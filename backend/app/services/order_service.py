from nanoid import generate
from sqlmodel import Session, select
from app.models.order import Order, OrderLineItem, OrderStatus, VALID_TRANSITIONS
from app.models.product import Product, SizeVariant
from typing import Optional

# NanoID alphabet: uppercase alphanumeric, no ambiguous chars
CUSTOM_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
ORDER_ID_PREFIX = "ANP-"


def generate_order_id() -> str:
    """Generate a unique order ID like ANP-7X3K2F9R."""
    return f"{ORDER_ID_PREFIX}{generate(alphabet=CUSTOM_ALPHABET, size=8)}"


def validate_status_transition(current: OrderStatus, new: str) -> bool:
    """Check if a status transition is valid."""
    try:
        new_status = OrderStatus(new)
    except ValueError:
        return False
    return new_status in VALID_TRANSITIONS.get(current, [])


def create_order(
    session: Session,
    customer_name: str,
    customer_email: str,
    customer_phone: str,
    delivery_address: str,
    cart_items: list[dict],
) -> Order:
    """Create an order from cart items, decrementing stock."""
    total_pkr = 0
    line_items_data = []

    for item in cart_items:
        product = session.get(Product, item["product_id"])
        if not product:
            raise ValueError(f"Product not found: {item['product_id']}")

        if product.stock_quantity < item["quantity"]:
            raise ValueError(
                f"Insufficient stock for {product.name}. "
                f"Available: {product.stock_quantity}, "
                f"you ordered: {item['quantity']}. "
                f"Please reduce the quantity and try again."
            )

        # Decrement stock
        product.stock_quantity -= item["quantity"]

        subtotal = item["unit_price_pkr"] * item["quantity"]
        total_pkr += subtotal
        subtotal_pkr = item["unit_price_pkr"] * item["quantity"]

        line_items_data.append({
            "product_id": item["product_id"],
            "size_variant_id": item["size_variant_id"],
            "product_name": item["product_name"],
            "size_ml": item["size_ml"],
            "unit_price_pkr": item["unit_price_pkr"],
            "quantity": item["quantity"],
            "subtotal_pkr": subtotal_pkr,
        })

    # Create order
    order = Order(
        order_id_display=generate_order_id(),
        customer_name=customer_name,
        customer_email=customer_email,
        customer_phone=customer_phone,
        delivery_address=delivery_address,
        status=OrderStatus.PLACED,
        total_pkr=total_pkr,
    )
    session.add(order)
    session.flush()

    # Create line items
    for li in line_items_data:
        line_item = OrderLineItem(order_id=order.id, **li)
        session.add(line_item)

    session.commit()
    session.refresh(order)
    return order


def get_order_by_display_id(session: Session, display_id: str) -> Optional[Order]:
    statement = select(Order).where(Order.order_id_display == display_id)
    return session.exec(statement).first()
