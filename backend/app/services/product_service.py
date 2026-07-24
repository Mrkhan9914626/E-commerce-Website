from sqlmodel import Session, select, text
from app.models.product import Product, SizeVariant
from app.models.order import OrderLineItem
from typing import Optional
from collections import defaultdict


def get_all_products(session: Session) -> list[Product]:
    statement = select(Product).order_by(Product.created_at.desc())
    return list(session.exec(statement).all())


def get_top_sellers(session: Session, limit: int = 5) -> list[Product]:
    """Return top-selling products.

    Priority:
    1. Admin-flagged (is_top_seller=True) products
    2. Best sellers by order volume (if no admin picks)
    3. Newest products (fallback)
    """
    # Priority 1: admin-flagged top sellers
    flagged = session.exec(
        select(Product).where(Product.is_top_seller == True).limit(limit)  # noqa: E712
    ).all()
    if flagged:
        return list(flagged)

    # Priority 2: aggregate order line items by volume
    stmt = select(
        OrderLineItem.product_id,
        text("SUM(quantity) as total_sold"),
    ).group_by(OrderLineItem.product_id).order_by(text("total_sold DESC")).limit(limit)

    rows = session.exec(stmt).all()
    if rows:
        product_ids = [row[0] for row in rows if row[0]]
        products = {p.id: p for p in session.exec(select(Product).where(Product.id.in_(product_ids))).all()}
        return [products[pid] for pid in product_ids if pid in products]

    # Priority 3: newest products
    fallback = select(Product).order_by(Product.created_at.desc()).limit(limit)
    return list(session.exec(fallback).all())


def get_product_by_id(session: Session, product_id: str) -> Optional[Product]:
    return session.get(Product, product_id)


def create_product(
    session: Session,
    name: str,
    description: Optional[str] = None,
    image_url: Optional[str] = None,
    stock_quantity: int = 0,
    cloudinary_public_id: Optional[str] = None,
    variants_data: Optional[list[dict]] = None,
) -> Product:
    product = Product(
        name=name,
        description=description,
        image_url=image_url,
        stock_quantity=stock_quantity,
        cloudinary_public_id=cloudinary_public_id,
    )
    session.add(product)
    session.flush()

    if variants_data:
        for v in variants_data:
            variant = SizeVariant(
                product_id=product.id,
                size_ml=v["size_ml"],
                price_pkr=v["price_pkr"],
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
    stock_quantity: Optional[int] = None,
    is_top_seller: Optional[bool] = None,
    variants_data: Optional[list[dict]] = None,
) -> Product:
    if name is not None:
        product.name = name
    if description is not None:
        product.description = description
    if stock_quantity is not None:
        product.stock_quantity = stock_quantity
    if is_top_seller is not None:
        product.is_top_seller = is_top_seller

    if variants_data is not None:
        # Update existing variants in-place so UUIDs stay the same.
        # This avoids breaking the FK constraint on order_line_items.size_variant_id
        # which references existing SizeVariant rows.
        existing_variants = session.exec(
            select(SizeVariant).where(SizeVariant.product_id == product.id)
        ).all()

        # Match by index — update prices on existing variants, add new ones if needed
        for i, v_data in enumerate(variants_data):
            if i < len(existing_variants):
                existing_variants[i].size_ml = v_data["size_ml"]
                existing_variants[i].price_pkr = v_data["price_pkr"]
            else:
                variant = SizeVariant(
                    product_id=product.id,
                    size_ml=v_data["size_ml"],
                    price_pkr=v_data["price_pkr"],
                )
                session.add(variant)

        # Remove *only* variants at the tail that are no longer present,
        # but only if they aren't referenced by an order line item.
        extra = existing_variants[len(variants_data):]
        for v in extra:
            in_use = session.exec(
                select(OrderLineItem).where(OrderLineItem.size_variant_id == v.id).limit(1)
            ).first()
            if in_use is None:
                session.delete(v)
            else:
                # Don't delete — leave orphaned variant rows; they will still
                # satisfy the FK for historical orders even though the UI can't
                # select them for new purchases. The product form can show a
                # "some variants cannot be removed (in use by orders)" message.
                pass

        session.flush()

    session.commit()
    session.refresh(product)
    return product


def delete_product(session: Session, product: Product) -> None:
    session.delete(product)
    session.commit()
