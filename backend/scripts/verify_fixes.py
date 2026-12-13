"""Try to break the site, and report whether it holds.

Every check below is an attack that WORKED against the code before the
September 2026 audit fixes. Run it against your local dev server:

    # 1. database up
    docker compose -f docker-compose.dev.yml up -d

    # 2. API up, in its own terminal
    cd backend && .venv/Scripts/uvicorn app.main:app --reload --port 8000

    # 3. then, from the backend/ folder
    .venv/Scripts/python scripts/verify_fixes.py

It creates one throwaway product, runs the attacks against the live HTTP API,
and deletes everything it made. It never touches your real data and never
needs your admin password.
"""

from __future__ import annotations

import sys
from decimal import Decimal
from pathlib import Path

# Running this as a file puts scripts/ on the import path, not backend/. Add
# the project root so `app` resolves however the script is invoked.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

try:
    import httpx
except ImportError:
    sys.exit("Missing dependency: pip install httpx")

from sqlmodel import Session, delete, select

from app.db import engine
from app.models.order import Order, OrderLineItem
from app.models.product import Product, SizeVariant
from app.models.review import Review

API = "http://127.0.0.1:8000"
TEST_PRODUCT = "ZZ Verification Sample (safe to delete)"

CUSTOMER = {
    "customer_name": "Test Buyer",
    "customer_email": "test@example.com",
    "customer_phone": "+923001234567",
    "delivery_address": "42 Test Street, Lahore",
}

REAL_PRICE = Decimal("15000.00")
START_STOCK = 10

results: list[tuple[bool, str, str]] = []


def check(passed: bool, title: str, detail: str) -> None:
    results.append((passed, title, detail))
    mark = "  PASS" if passed else "  FAIL"
    print(f"{mark}  {title}")
    print(f"        {detail}")


def setup(session: Session) -> SizeVariant:
    product = Product(name=TEST_PRODUCT)
    session.add(product)
    session.flush()
    variant = SizeVariant(
        product_id=product.id, size_ml=100,
        price_pkr=REAL_PRICE, stock_quantity=START_STOCK,
    )
    session.add(variant)
    session.commit()
    session.refresh(variant)
    return variant


def teardown(session: Session) -> None:
    products = session.exec(select(Product).where(Product.name == TEST_PRODUCT)).all()
    for product in products:
        variant_ids = [
            v.id for v in session.exec(
                select(SizeVariant).where(SizeVariant.product_id == product.id)
            ).all()
        ]
        order_ids = {
            li.order_id for li in session.exec(
                select(OrderLineItem).where(OrderLineItem.product_id == product.id)
            ).all()
        }
        if order_ids:
            session.exec(delete(OrderLineItem).where(OrderLineItem.order_id.in_(order_ids)))
            session.exec(delete(Order).where(Order.id.in_(order_ids)))
        if variant_ids:
            session.exec(delete(SizeVariant).where(SizeVariant.id.in_(variant_ids)))
        session.exec(delete(Product).where(Product.id == product.id))
    session.exec(delete(Review).where(Review.customer_name == "ZZ Verification Bot"))
    session.commit()


def main() -> int:
    try:
        httpx.get(f"{API}/health", timeout=3).raise_for_status()
    except Exception:
        return fail_fast(
            f"Cannot reach the API at {API}.\n"
            "Start it with:  cd backend && .venv/Scripts/uvicorn app.main:app --reload --port 8000"
        )

    with Session(engine) as session:
        teardown(session)          # clear anything a previous run left behind
        variant = setup(session)
        client = httpx.Client(base_url=API, timeout=10)

        print()
        print("=" * 68)
        print("  Trying five attacks that used to work")
        print("=" * 68)
        print()

        # 1 ── Buy a PKR 15,000 perfume for PKR 1 -------------------------
        r = client.post("/api/orders", json={
            **CUSTOMER,
            "direct_items": [{
                "size_variant_id": variant.id,
                "unit_price_pkr": 1.0,      # the lie
                "product_name": "Free Sample",
                "size_ml": 1,
                "quantity": 1,
            }],
        })
        charged = r.json().get("total_pkr") if r.status_code == 201 else None
        check(
            charged == float(REAL_PRICE),
            "Price tampering",
            f"Asked to pay PKR 1 for a PKR 15,000 bottle -> actually charged PKR {charged:,.2f}"
            if charged else f"Unexpected response: HTTP {r.status_code}",
        )

        # 2 ── Order a negative quantity to inflate stock -----------------
        before = current_stock(session, variant.id)
        r = client.post("/api/orders", json={
            **CUSTOMER,
            "direct_items": [{"size_variant_id": variant.id, "quantity": -5}],
        })
        after = current_stock(session, variant.id)
        check(
            r.status_code == 422 and after == before,
            "Negative quantity",
            f"Ordered -5 units -> HTTP {r.status_code}; stock unchanged "
            f"({before} before, {after} after). It used to jump to {before + 5}.",
        )

        # 3 ── Post a review and have it appear instantly -----------------
        r = client.post("/api/reviews", json={
            "customer_name": "ZZ Verification Bot",
            "rating": 5,
            "content": "Totally legitimate review posted by a stranger on the internet.",
        })
        live = client.get("/api/reviews").json()
        leaked = any(x["customer_name"] == "ZZ Verification Bot" for x in live)
        check(
            r.status_code == 201 and not leaked,
            "Unmoderated reviews",
            "Posted an anonymous review -> accepted, but NOT shown publicly until you approve it",
        )

        # 4 ── Give a review an impossible star rating --------------------
        r = client.post("/api/reviews", json={
            "customer_name": "ZZ Verification Bot",
            "rating": 9999,
            "content": "Nine thousand stars for this wonderful perfume shop.",
        })
        check(r.status_code == 422, "Impossible star rating",
              f"Submitted a 9999-star review -> HTTP {r.status_code} (rejected)")

        # 5 ── Read exact stock levels from the public API ----------------
        listing = client.get("/api/products").json()
        sample = next((p for p in listing if p["name"] == TEST_PRODUCT), None)
        hidden = sample is not None and "stock_quantity" not in sample and all(
            "stock_quantity" not in v for v in sample["variants"]
        )
        check(hidden, "Stock-level snooping",
              "Public product data reports in_stock / low_stock only, not exact counts "
              "a competitor could track")

        client.close()
        teardown(session)

    print()
    print("=" * 68)
    passed = sum(1 for ok, _, _ in results if ok)
    if passed == len(results):
        print(f"  All {len(results)} attacks blocked. Test data cleaned up.")
        print("=" * 68)
        return 0
    print(f"  {passed}/{len(results)} blocked — the failures above need attention.")
    print("=" * 68)
    return 1


def current_stock(session: Session, variant_id: str) -> int:
    session.expire_all()
    variant = session.get(SizeVariant, variant_id)
    return variant.stock_quantity if variant else -1


def fail_fast(message: str) -> int:
    print(message, file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
