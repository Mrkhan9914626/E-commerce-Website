from sqlmodel import Session, select
from app.models.product import Product, SizeVariant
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
        # Remove existing variants
        existing_variants = session.exec(
            select(SizeVariant).where(SizeVariant.product_id == product.id)
        ).all()
        for v in existing_variants:
            session.delete(v)
        session.flush()

        # Add new variants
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


def delete_product(session: Session, product: Product) -> None:
    session.delete(product)
    session.commit()
