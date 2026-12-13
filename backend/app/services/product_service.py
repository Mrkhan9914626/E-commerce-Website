from sqlalchemy.orm import selectinload
from decimal import Decimal
from typing import Optional

from sqlmodel import Session, func, select

from app.models.order import Order, OrderLineItem, OrderStatus
from app.models.product import Product, SizeVariant


def get_all_products(
    session: Session,
    include_archived: bool = False,
    limit: int | None = None,
    offset: int = 0,
) -> list[Product]:
    """List products, eager-loading variants to avoid an N+1 per product."""
    statement = select(Product).options(selectinload(Product.variants))
    if not include_archived:
        statement = statement.where(Product.is_archived == False)  # noqa: E712
    statement = statement.order_by(Product.created_at.desc()).offset(offset)
    if limit is not None:
        statement = statement.limit(limit)
    return list(session.exec(statement).all())


def get_top_sellers(session: Session, limit: int = 5) -> list[Product]:
    """Return top-selling products, variants eager-loaded.

    Priority:
    1. Admin-flagged (is_top_seller=True) products
    2. Best sellers by order volume
    3. Newest products (fallback)
    """
    base = select(Product).options(selectinload(Product.variants)).where(
        Product.is_archived == False  # noqa: E712
    )

    flagged = session.exec(
        base.where(Product.is_top_seller == True).limit(limit)  # noqa: E712
    ).all()
    if flagged:
        return list(flagged)

    # Aggregate sold quantity per product, excluding cancelled orders.
    ranked = session.exec(
        select(OrderLineItem.product_id, func.sum(OrderLineItem.quantity).label("sold"))
        .join(Order, Order.id == OrderLineItem.order_id)
        .where(Order.status != OrderStatus.CANCELLED)
        .group_by(OrderLineItem.product_id)
        .order_by(func.sum(OrderLineItem.quantity).desc())
        .limit(limit)
    ).all()

    if ranked:
        product_ids = [row[0] for row in ranked if row[0]]
        found = {
            p.id: p
            for p in session.exec(base.where(Product.id.in_(product_ids))).all()
        }
        ordered = [found[pid] for pid in product_ids if pid in found]
        if ordered:
            return ordered

    return list(session.exec(base.order_by(Product.created_at.desc()).limit(limit)).all())


def get_product_by_id(session: Session, product_id: str) -> Optional[Product]:
    return session.get(Product, product_id)


def count_products(session: Session, include_archived: bool = False) -> int:
    statement = select(func.count(Product.id))
    if not include_archived:
        statement = statement.where(Product.is_archived == False)  # noqa: E712
    return int(session.exec(statement).one())


def create_product(
    session: Session,
    name: str,
    description: Optional[str] = None,
    image_url: Optional[str] = None,
    cloudinary_public_id: Optional[str] = None,
    variants_data: Optional[list[dict]] = None,
) -> Product:
    product = Product(
        name=name,
        description=description,
        image_url=image_url,
        cloudinary_public_id=cloudinary_public_id,
    )
    session.add(product)
    session.flush()

    if variants_data:
        for v in variants_data:
            variant = SizeVariant(
                product_id=product.id,
                size_ml=int(v["size_ml"]),
                price_pkr=Decimal(str(v["price_pkr"])),
                stock_quantity=int(v.get("stock_quantity", 0)),
            )
            session.add(variant)

    session.commit()
    session.refresh(product)
    return product


def update_product(
    session: Session,
    product: Product,
    name: Optional[str] = None,
    description: Optional[str] = None,
    is_top_seller: Optional[bool] = None,
    variants_data: Optional[list[dict]] = None,
) -> Product:
    if name is not None:
        product.name = name
    if description is not None:
        product.description = description
    if is_top_seller is not None:
        product.is_top_seller = is_top_seller

    if variants_data is not None:
        _sync_variants(session, product, variants_data)

    session.commit()
    session.refresh(product)
    return product


class StaleStockError(ValueError):
    pass


def _sync_variants(session: Session, product: Product, variants_data: list[dict]) -> None:
    """Reconcile a product's variants against the submitted list.

    Matching is by variant id, never by list position. The previous index-based
    approach ran against an unordered query, so re-ordering variants in the UI
    (or Postgres simply returning rows in a different order after an update)
    could move a price onto the wrong size.
    """
    existing = {
        v.id: v
        for v in session.exec(
            select(SizeVariant).where(SizeVariant.product_id == product.id)
            .with_for_update().execution_options(populate_existing=True)
        ).all()
    }
    submitted_ids: set[str] = set()

    for data in variants_data:
        try:
            size_ml = int(data["size_ml"])
            price_pkr = Decimal(str(data["price_pkr"]))
            stock_quantity = data.get("stock_quantity")
            if stock_quantity is not None:
                stock_quantity = int(stock_quantity)
        except (KeyError, TypeError, ValueError) as exc:
            raise ValueError(
                "Each variant needs a numeric size_ml and price_pkr."
            ) from exc
        if size_ml <= 0 or price_pkr < 0 or (stock_quantity is not None and stock_quantity < 0):
            raise ValueError(
                "Variant size must be positive; price and stock cannot be negative."
            )

        variant_id = data.get("id")
        if variant_id and variant_id in existing:
            variant = existing[variant_id]
            if stock_quantity is not None and stock_quantity != variant.stock_quantity:
                if data.get("expected_stock_quantity") != variant.stock_quantity:
                    raise StaleStockError("Stock changed since this product was opened. Reload and try again.")
            variant.size_ml = size_ml
            variant.price_pkr = price_pkr
            if stock_quantity is not None:
                variant.stock_quantity = stock_quantity
            session.add(variant)
            submitted_ids.add(variant_id)
        else:
            session.add(
                SizeVariant(
                    product_id=product.id,
                    size_ml=size_ml,
                    price_pkr=price_pkr,
                    stock_quantity=stock_quantity if stock_quantity is not None else 0,
                )
            )

    # Remove variants the admin dropped, unless an order references them —
    # those rows must survive to satisfy the FK on historical line items.
    for variant_id, variant in existing.items():
        if variant_id in submitted_ids:
            continue
        in_use = session.exec(
            select(OrderLineItem).where(OrderLineItem.size_variant_id == variant_id).limit(1)
        ).first()
        if in_use is None:
            session.delete(variant)

    session.flush()


def product_has_order_history(session: Session, product: Product) -> bool:
    return (
        session.exec(
            select(OrderLineItem).where(OrderLineItem.product_id == product.id).limit(1)
        ).first()
        is not None
    )


def delete_product(session: Session, product: Product) -> None:
    """Delete a product outright. Only safe with no order history."""
    session.delete(product)
    session.commit()


def archive_product(session: Session, product: Product) -> None:
    """Hide a product from the storefront while preserving order history."""
    product.is_archived = True
    session.add(product)
    session.commit()
