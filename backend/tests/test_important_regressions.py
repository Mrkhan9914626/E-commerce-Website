"""Regression tests for the Important findings from the September 2026 audit.

Companion to test_security_regressions.py, which covers the Critical ones.
"""

from datetime import datetime, timezone
from decimal import Decimal

import pytest
from fastapi import status
from pwdlib import PasswordHash
from sqlmodel import Session

from app.models.order import Order
from app.models.product import Product, SizeVariant
from app.services import cart_service, dashboard_service, order_service, product_service
from tests.test_admin import _login_admin

password_hash = PasswordHash.recommended()

VALID_CUSTOMER = {
    "customer_name": "Ali Raza",
    "customer_email": "ali@example.com",
    "customer_phone": "+923001234567",
    "delivery_address": "42 Model Town, Lahore",
}


def _product(session: Session, stock: int = 10, price: str = "15000.00") -> tuple:
    product = Product(name="Oud Al-Noor")
    session.add(product)
    session.flush()
    variant = SizeVariant(
        product_id=product.id, size_ml=100, price_pkr=Decimal(price), stock_quantity=stock
    )
    session.add(variant)
    session.commit()
    session.refresh(product)
    session.refresh(variant)
    return product, variant


# ------------------ I1: dashboard month rollover ---------------------------

@pytest.mark.parametrize("month", range(1, 13))
def test_month_labels_never_overflow(month):
    """replace(month=month + i) raised ValueError for Jan-May windows."""
    base = datetime(2027, month, 1, tzinfo=timezone.utc)
    six_back = dashboard_service._add_months(base, -5)
    labels = [dashboard_service._add_months(six_back, i).strftime("%b %Y") for i in range(6)]
    assert len(set(labels)) == 6, "month buckets must be distinct"


def test_monthly_buckets_do_not_merge_across_years():
    """Bucketing on a bare '%b' label merged Sep 2025 into Sep 2026."""
    base = datetime(2027, 3, 1, tzinfo=timezone.utc)
    labels = [dashboard_service._add_months(base, -i).strftime("%b %Y") for i in range(14)]
    assert len(set(labels)) == 14


def test_dashboard_renders_for_an_admin(client, session: Session):
    _login_admin(client, session)
    response = client.get("/api/admin/dashboard")
    assert response.status_code == status.HTTP_200_OK
    body = response.json()
    assert len(body["revenue_chart"]["monthly"]) == 6
    assert len(body["revenue_chart"]["weekly"]) == 7


# ------------------ I2: stock restored on cancellation ---------------------

def test_cancelling_an_order_returns_stock(client, session: Session):
    product, variant = _product(session, stock=10)
    client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": variant.id, "quantity": 3}]},
    )
    session.expire_all()
    assert session.get(SizeVariant, variant.id).stock_quantity == 7

    _login_admin(client, session)
    order = session.exec(order_service.select(Order)).first()
    client.patch(f"/api/admin/orders/{order.id}", json={"status": "Cancelled"})

    session.expire_all()
    assert session.get(SizeVariant, variant.id).stock_quantity == 10


def test_stock_restore_is_idempotent(client, session: Session):
    """Restoring twice must not credit inventory that was never returned."""
    product, variant = _product(session, stock=10)
    client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": variant.id, "quantity": 3}]},
    )
    order = session.exec(order_service.select(Order)).first()

    assert order_service.restore_stock(session, order) is True
    session.commit()
    assert order_service.restore_stock(session, order) is False
    session.commit()

    session.expire_all()
    assert session.get(SizeVariant, variant.id).stock_quantity == 10


def test_archiving_an_order_hides_it_but_keeps_the_record(client, session: Session):
    product, variant = _product(session, stock=10)
    client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": variant.id, "quantity": 1}]},
    )
    _login_admin(client, session)
    order = session.exec(order_service.select(Order)).first()

    assert client.patch(f"/api/admin/orders/{order.id}", json={"status": "Cancelled"}).status_code == 200
    assert client.delete(f"/api/admin/orders/{order.id}").status_code == 200
    assert client.get("/api/admin/orders").json() == []

    session.expire_all()
    kept = session.get(Order, order.id)
    assert kept is not None and kept.is_archived is True
    # Cancellation returns reserved stock; archiving only hides the record.
    assert session.get(SizeVariant, variant.id).stock_quantity == 10


# ------------------ I4: variants matched by id, not position ---------------

def test_updating_variants_does_not_scramble_prices(client, session: Session):
    """Index matching against an unordered query could move a price onto the
    wrong size. Matching by id makes submission order irrelevant."""
    product = Product(name="Attar")
    session.add(product)
    session.flush()
    small = SizeVariant(product_id=product.id, size_ml=30, price_pkr=Decimal("1000.00"))
    large = SizeVariant(product_id=product.id, size_ml=100, price_pkr=Decimal("5000.00"))
    session.add(small)
    session.add(large)
    session.commit()
    small_id, large_id = small.id, large.id

    _login_admin(client, session)
    # Submitted in reverse order, prices unchanged.
    response = client.put(
        f"/api/admin/products/{product.id}",
        json={
            "variants": [
                {"id": large_id, "size_ml": 100, "price_pkr": 5000},
                {"id": small_id, "size_ml": 30, "price_pkr": 1000},
            ]
        },
    )
    assert response.status_code == status.HTTP_200_OK

    session.expire_all()
    assert session.get(SizeVariant, small_id).size_ml == 30
    assert float(session.get(SizeVariant, small_id).price_pkr) == 1000.0
    assert session.get(SizeVariant, large_id).size_ml == 100
    assert float(session.get(SizeVariant, large_id).price_pkr) == 5000.0


def test_product_update_rejects_malformed_variants(client, session: Session):
    """A missing size_ml used to raise KeyError and surface as a 500."""
    product, _ = _product(session)
    _login_admin(client, session)

    response = client.put(
        f"/api/admin/products/{product.id}",
        json={"variants": [{"price_pkr": 100}]},
    )
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


@pytest.mark.parametrize(
    "bad",
    [
        {"name": ""},
        {"variants": [{"size_ml": 50, "price_pkr": 10, "stock_quantity": -5}]},
        {"variants": [{"size_ml": -1, "price_pkr": 10}]},
    ],
)
def test_product_update_validates_its_body(client, session: Session, bad):
    product, _ = _product(session)
    _login_admin(client, session)
    response = client.put(f"/api/admin/products/{product.id}", json=bad)
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


# ------------------ I7: products with history are archived -----------------

def test_product_with_order_history_is_archived_not_deleted(client, session: Session):
    """Deleting it would violate the FK on order_line_items and 500."""
    product, variant = _product(session, stock=10)
    client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": variant.id, "quantity": 1}]},
    )
    _login_admin(client, session)

    assert client.delete(f"/api/admin/products/{product.id}").status_code == 204

    session.expire_all()
    kept = session.get(Product, product.id)
    assert kept is not None and kept.is_archived is True
    # Gone from the storefront either way.
    assert client.get("/api/products").json() == []
    assert client.get(f"/api/products/{product.id}").status_code == 404


def test_product_without_history_is_deleted_outright(client, session: Session):
    product, _ = _product(session)
    _login_admin(client, session)

    assert client.delete(f"/api/admin/products/{product.id}").status_code == 204
    session.expire_all()
    assert session.get(Product, product.id) is None


# ------------------ I9: cart cookie stays inside the browser cap -----------

def test_full_cart_cookie_fits_in_4096_bytes():
    """Browsers silently drop a larger cookie, emptying the customer's cart."""
    from app.api.cart import MAX_CART_ITEMS

    entries = [cart_service.make_entry(f"{i:036d}", 50) for i in range(MAX_CART_ITEMS)]
    encoded = cart_service.encrypt_cart({"items": entries})
    assert len(encoded) < 4096, f"cart cookie is {len(encoded)} bytes at max size"


def test_cart_rejects_more_than_the_item_cap(client, session: Session):
    from app.api.cart import MAX_CART_ITEMS

    product = Product(name="Attar")
    session.add(product)
    session.flush()
    variants = [
        SizeVariant(
            product_id=product.id,
            size_ml=i + 1,
            price_pkr=Decimal("100.00"),
            stock_quantity=10,
        )
        for i in range(MAX_CART_ITEMS + 1)
    ]
    for v in variants:
        session.add(v)
    session.commit()

    for v in variants[:MAX_CART_ITEMS]:
        r = client.post(
            "/api/cart",
            json={"product_id": product.id, "size_variant_id": v.id, "quantity": 1},
        )
        assert r.status_code == status.HTTP_200_OK

    overflow = client.post(
        "/api/cart",
        json={"product_id": product.id, "size_variant_id": variants[-1].id, "quantity": 1},
    )
    assert overflow.status_code == status.HTTP_400_BAD_REQUEST
    assert overflow.json()["detail"]["error"]["code"] == "CART_FULL"


# ------------------ I10: bounded public inputs -----------------------------

@pytest.mark.parametrize(
    "payload",
    [
        {"name": "A", "message": "long enough message here"},
        {"name": "Ali", "message": "short"},
        {"name": "Ali", "message": "x" * 5000},
        {"name": "Ali", "message": "long enough message here", "email": "notanemail"},
    ],
)
def test_contact_form_rejects_out_of_bounds_input(client, payload):
    assert client.post("/api/contact", json=payload).status_code == 422


# ------------------ I13: logout actually ends the session ------------------

def test_logout_invalidates_the_issued_token(client, session: Session):
    _login_admin(client, session)
    assert client.get("/api/admin/orders").status_code == status.HTTP_200_OK

    stolen = client.cookies.get("access_token")
    client.post("/api/admin/logout")

    # A token captured before logout must no longer work.
    client.cookies.set("access_token", stolen)
    response = client.get("/api/admin/orders")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
    assert response.json()["detail"]["error"]["code"] == "TOKEN_REVOKED"


def test_password_change_revokes_other_sessions_but_keeps_this_one(client, session: Session):
    _login_admin(client, session)
    old_token = client.cookies.get("access_token")

    changed = client.post(
        "/api/admin/change-password",
        json={"current_password": "test-admin-password", "new_password": "a-brand-new-password"},
    )
    assert changed.status_code == status.HTTP_200_OK
    # The current browser keeps working — it was re-issued fresh cookies.
    assert client.get("/api/admin/orders").status_code == status.HTTP_200_OK

    client.cookies.set("access_token", old_token)
    assert client.get("/api/admin/orders").status_code == status.HTTP_401_UNAUTHORIZED


# ------------------ I14: pagination ----------------------------------------

def test_product_list_paginates(client, session: Session):
    for i in range(8):
        p = Product(name=f"Perfume {i}")
        session.add(p)
    session.commit()

    assert len(client.get("/api/products?limit=3").json()) == 3
    assert len(client.get("/api/products?limit=3&offset=6").json()) == 2
    assert client.get("/api/products?limit=0").status_code == 422


def test_admin_order_list_paginates(client, session: Session):
    _, variant = _product(session, stock=50)
    for _ in range(4):
        client.post(
            "/api/orders",
            json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": variant.id, "quantity": 1}]},
        )
    _login_admin(client, session)
    assert len(client.get("/api/admin/orders?limit=2").json()) == 2


# ------------------ I16: exact money ---------------------------------------

def test_order_totals_are_exact(client, session: Session):
    """3 x 6666.65 is 19999.949999999997 in float arithmetic."""
    _, variant = _product(session, stock=10, price="6666.65")

    response = client.post(
        "/api/orders",
        json={**VALID_CUSTOMER, "direct_items": [{"size_variant_id": variant.id, "quantity": 3}]},
    )
    assert response.status_code == status.HTTP_201_CREATED

    order = session.exec(order_service.select(Order)).first()
    assert order.total_pkr == Decimal("19999.95")


def test_money_columns_are_numeric_not_float():
    from sqlalchemy import Numeric

    assert isinstance(Order.__table__.c.total_pkr.type, Numeric)
    assert isinstance(SizeVariant.__table__.c.price_pkr.type, Numeric)


# ------------------ I17: timezone-aware timestamps -------------------------

def test_timestamp_columns_declare_a_timezone():
    assert Order.__table__.c.created_at.type.timezone is True
    assert Product.__table__.c.created_at.type.timezone is True


def test_shop_timezone_conversion_handles_naive_values():
    """SQLite returns naive datetimes; they must be read as UTC, not local."""
    naive = datetime(2026, 9, 5, 20, 0, 0)
    converted = dashboard_service._as_shop_tz(naive)
    assert converted.tzinfo is not None
    # 20:00 UTC is 01:00 the next day in Pakistan (UTC+5).
    assert (converted.hour, converted.day) == (1, 6)


# ------------------ I14/I15: no N+1 on the product list --------------------

def test_product_list_does_not_issue_a_query_per_product(client, session: Session):
    """Variants are eager-loaded; this used to be one query per product."""
    from sqlalchemy import event

    for i in range(10):
        p = Product(name=f"Perfume {i}")
        session.add(p)
        session.flush()
        session.add(SizeVariant(product_id=p.id, size_ml=50, price_pkr=Decimal("100.00")))
    session.commit()
    session.expire_all()

    queries: list[str] = []

    def record(conn, cursor, statement, *args):
        queries.append(statement)

    event.listen(session.bind, "before_cursor_execute", record)
    try:
        products = product_service.get_all_products(session)
        _ = [list(p.variants) for p in products]
    finally:
        event.remove(session.bind, "before_cursor_execute", record)

    assert len(products) == 10
    # One query for products, one for all their variants — not 11.
    assert len(queries) <= 3, f"expected eager loading, saw {len(queries)} queries"
