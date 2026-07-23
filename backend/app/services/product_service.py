from sqlmodel import Session, select
from app.models.product import Product, SizeVariant
from app.models.order import OrderLineItem
from typing import Optional


def get_all_products(session: Session) -> list[Product]:
    statement = select(Product).order_by(Product.created_at.desc())
    return list(session.exec(statement).all())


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
    variants_data: Optional[list[dict]] = None,
) -> Product:
    if name is not None:
        product.name = name
    if description is not None:
        product.description = description
    if stock_quantity is not None:
        product.stock_quantity = stock_quantity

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
