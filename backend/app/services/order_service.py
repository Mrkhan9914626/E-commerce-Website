from decimal import Decimal
from typing import Optional

from nanoid import generate
from sqlmodel import Session, select
from sqlalchemy.exc import IntegrityError

from app.models.order import Order, OrderLineItem, OrderStatus, VALID_TRANSITIONS
from app.models.product import Product, SizeVariant

# NanoID alphabet: uppercase alphanumeric, no ambiguous chars
CUSTOM_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
ORDER_ID_PREFIX = "ANP-"

# Guards against a single line item draining stock or booking an absurd order.
MAX_QUANTITY_PER_ITEM = 50
MAX_ORDER_LINES = 25
MAX_TOTAL_UNITS = 50


ORDER_ID_ATTEMPTS = 5


class PriceChangedError(ValueError):
    pass


class IdempotencyConflict(ValueError):
    pass


def existing_order_for_key(session: Session, key: str, request_hash: str) -> Order | None:
    existing = session.exec(select(Order).where(Order.idempotency_key == key)).first()
    if existing is not None and existing.request_hash != request_hash:
        raise IdempotencyConflict("This checkout key was already used for a different request.")
    return existing


def generate_order_id(session: Session | None = None) -> str:
    """Generate a unique order ID like ANP-7X3K2F9R.

    8 characters from a 32-character alphabet is ~1.1e12 combinations, so a
    collision is vanishingly unlikely — but order_id_display is unique, and an
    unretried collision would surface as an opaque 500 with the order lost.
    """
    for _ in range(ORDER_ID_ATTEMPTS):
        candidate = f"{ORDER_ID_PREFIX}{generate(alphabet=CUSTOM_ALPHABET, size=8)}"
        if session is None:
            return candidate
        taken = session.exec(
            select(Order).where(Order.order_id_display == candidate).limit(1)
        ).first()
        if taken is None:
            return candidate
    raise ValueError("Could not allocate an order ID. Please try again.")


def validate_status_transition(current: OrderStatus, new: str) -> bool:
    """Check if a status transition is valid."""
    try:
        new_status = OrderStatus(new)
    except ValueError:
        return False
    return new_status in VALID_TRANSITIONS.get(current, [])


def _coerce_quantity(raw) -> int:
    """Validate a client-supplied quantity.

    Rejects bools (``True`` is an int in Python), non-integers, zero and
    negatives. A negative quantity would otherwise pass the stock check and
    *increase* inventory when the decrement runs.
    """
    if isinstance(raw, bool) or not isinstance(raw, int):
        raise ValueError("Item quantity must be a whole number.")
    if raw < 1:
        raise ValueError("Item quantity must be at least 1.")
    if raw > MAX_QUANTITY_PER_ITEM:
        raise ValueError(
            f"Maximum {MAX_QUANTITY_PER_ITEM} units per item. "
            f"Contact us directly for bulk orders."
        )
    return raw


def create_order(
    session: Session,
    customer_name: str,
    customer_email: str,
    customer_phone: str,
    delivery_address: str,
    cart_items: list[dict],
    expected_total_pkr: Decimal | None = None,
    idempotency_key: str | None = None,
    request_hash: str | None = None,
) -> Order:
    """Create an order from cart items, pricing every line from the database.

    Only ``size_variant_id`` and ``quantity`` are read from ``cart_items``.
    Price, product name and size are always looked up server-side, so neither a
    tampered request body nor a stale cart cookie can influence what the
    customer is charged.
    """
    if not cart_items:
        raise ValueError("Cannot place an order with no items.")
    if len(cart_items) > MAX_ORDER_LINES:
        raise ValueError("Too many items in one order. Contact us for bulk orders.")

    if idempotency_key and request_hash:
        existing = existing_order_for_key(session, idempotency_key, request_hash)
        if existing is not None:
            return existing

    quantities: dict[str, int] = {}
    for item in cart_items:
        quantity = _coerce_quantity(item.get("quantity"))
        variant_id = item.get("size_variant_id")
        quantities[variant_id] = quantities.get(variant_id, 0) + quantity
        _coerce_quantity(quantities[variant_id])
    if sum(quantities.values()) > MAX_TOTAL_UNITS:
        raise ValueError("Maximum 50 units per order. Contact us for bulk orders.")

    total_pkr = Decimal("0.00")
    line_items_data = []
    # Variants are locked once and reused, so a cart listing the same variant
    # twice is checked against a level that reflects the earlier decrement.
    locked_variants: dict[str, SizeVariant] = {}

    for variant_id, quantity in quantities.items():

        variant = locked_variants.get(variant_id)
        if variant is None:
            # Lock the row for the transaction so two concurrent checkouts
            # cannot both pass the stock check on the last unit.
            variant = session.exec(
                select(SizeVariant)
                .where(SizeVariant.id == variant_id)
                .with_for_update()
            ).first()
            if variant is None:
                raise ValueError(
                    "One of the items in your cart is no longer available. "
                    "Please remove it and try again."
                )
            locked_variants[variant_id] = variant

        if idempotency_key and request_hash:
            existing = existing_order_for_key(session, idempotency_key, request_hash)
            if existing is not None:
                return existing

        product = session.get(Product, variant.product_id)
        if product is None or product.is_archived:
            raise ValueError(
                "One of the items in your cart is no longer available. "
                "Please remove it and try again."
            )

        if variant.stock_quantity < quantity:
            raise ValueError(
                f"Insufficient stock for {product.name} ({variant.size_ml}ml). "
                f"Available: {variant.stock_quantity}, "
                f"you ordered: {quantity}. "
                f"Please reduce the quantity and try again."
            )

        # Every value below comes from the database, never from the client.
        unit_price_pkr = Decimal(variant.price_pkr)
        subtotal_pkr = unit_price_pkr * quantity
        total_pkr += subtotal_pkr

        line_items_data.append({
            "product_id": product.id,
            "size_variant_id": variant.id,
            "product_name": product.name,
            "size_ml": variant.size_ml,
            "unit_price_pkr": unit_price_pkr,
            "quantity": quantity,
            "subtotal_pkr": subtotal_pkr,
        })

    if expected_total_pkr is not None and total_pkr != expected_total_pkr:
        raise PriceChangedError("Prices changed. Review the updated total before placing your order.")

    for li in line_items_data:
        locked_variants[li["size_variant_id"]].stock_quantity -= li["quantity"]

    order = Order(
        order_id_display=generate_order_id(session),
        idempotency_key=idempotency_key,
        request_hash=request_hash,
        customer_name=customer_name,
        customer_email=customer_email,
        customer_phone=customer_phone,
        delivery_address=delivery_address,
        status=OrderStatus.PLACED,
        total_pkr=total_pkr,
    )
    session.add(order)
    session.flush()

    for li in line_items_data:
        session.add(OrderLineItem(order_id=order.id, **li))

    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        if idempotency_key and request_hash:
            existing = existing_order_for_key(session, idempotency_key, request_hash)
            if existing is not None:
                return existing
        raise
    session.refresh(order)
    return order


def restore_stock(session: Session, order: Order) -> bool:
    """Return an order's quantities to inventory. Idempotent.

    Guarded by Order.stock_restored so cancelling an already-cancelled order,
    or re-running the operation, cannot credit the same units twice.
    """
    order = session.exec(
        select(Order).where(Order.id == order.id)
        .with_for_update().execution_options(populate_existing=True)
    ).one()
    if order.stock_restored:
        return False

    for line_item in order.line_items:
        variant = session.exec(
            select(SizeVariant)
            .where(SizeVariant.id == line_item.size_variant_id)
            .with_for_update()
        ).first()
        if variant is not None:
            variant.stock_quantity += line_item.quantity

    order.stock_restored = True
    session.add(order)
    return True


def get_order_by_display_id(session: Session, display_id: str) -> Optional[Order]:
    statement = select(Order).where(Order.order_id_display == display_id)
    return session.exec(statement).first()
