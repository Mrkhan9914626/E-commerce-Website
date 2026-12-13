"""Order notifications.

Cash-on-delivery has no payment webhook to lean on, so the only signal that an
order exists is what this module sends. Two emails go out when an order is
placed: a confirmation to the customer, and an alert to the shop.

Delivery uses plain SMTP, which every provider (Gmail, Zoho, SendGrid, Mailgun,
Amazon SES) exposes. When SMTP is not configured the message is logged instead
of raising, so a mail outage can never cost the shop an order.
"""

import logging
import smtplib
from email.message import EmailMessage

from app.config import settings
from app.models.order import Order
from app.auth.order_access import tracking_token

logger = logging.getLogger("alnoor.notifications")


def _send_email(to: str, subject: str, body: str) -> bool:
    """Send one email. Returns False on any failure; never raises."""
    if not (settings.smtp_host and settings.smtp_from):
        logger.info("SMTP not configured — email delivery skipped")
        return False

    message = EmailMessage()
    message["From"] = settings.smtp_from
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
            if settings.smtp_use_tls:
                smtp.starttls()
            if settings.smtp_user:
                smtp.login(settings.smtp_user, settings.smtp_password)
            smtp.send_message(message)
        logger.info("Sent %r to %s", subject, to)
        return True
    except Exception:
        logger.exception("Failed to send %r to %s", subject, to)
        return False


def _format_lines(order: Order) -> str:
    lines = [
        f"  {li.quantity} x {li.product_name} ({li.size_ml}ml)"
        f"  —  Rs. {li.subtotal_pkr:,.0f}"
        for li in order.line_items
    ]
    return "\n".join(lines)


def _order_summary(order: Order) -> str:
    return (
        f"Order:    {order.order_id_display}\n"
        f"Placed:   {order.created_at:%d %b %Y, %H:%M} UTC\n"
        f"Total:    Rs. {order.total_pkr:,.0f} (Cash on Delivery)\n\n"
        f"Items\n{_format_lines(order)}\n"
    )


def send_order_confirmation(order: Order) -> bool:
    """Email the customer their order ID and a summary."""
    body = (
        f"Assalam-u-Alaikum {order.customer_name},\n\n"
        f"Thank you for your order with Al-Noor Perfumes.\n\n"
        f"{_order_summary(order)}\n"
        f"Delivering to:\n  {order.delivery_address}\n\n"
        f"You can check your order status any time at:\n"
        f"  {settings.base_url}/order-confirmation/{order.order_id_display}?token={tracking_token(order.order_id_display)}\n"
        f"Keep your order ID {order.order_id_display} handy — you'll need it.\n\n"
        f"Payment is cash on delivery. We'll be in touch to confirm.\n\n"
        f"Al-Noor Perfumes"
    )
    return _send_email(
        order.customer_email,
        f"Your Al-Noor order {order.order_id_display}",
        body,
    )


def send_new_order_alert(order: Order) -> bool:
    """Email the shop so a new order is not missed overnight."""
    if not settings.shop_notification_email:
        logger.info("No SHOP_NOTIFICATION_EMAIL set — new order %s", order.order_id_display)
        return False

    body = (
        f"New order received.\n\n"
        f"{_order_summary(order)}\n"
        f"Customer\n"
        f"  {order.customer_name}\n"
        f"  {order.customer_phone}\n"
        f"  {order.customer_email}\n\n"
        f"Deliver to\n  {order.delivery_address}\n\n"
        f"Manage it at {settings.base_url}/admin/orders\n"
    )
    return _send_email(
        settings.shop_notification_email,
        f"New order {order.order_id_display} — Rs. {order.total_pkr:,.0f}",
        body,
    )


def send_status_update(order: Order) -> bool:
    """Tell the customer their order has shipped or been delivered."""
    wording = {
        "Confirmed": "has been confirmed and is being prepared",
        "Shipped": "is on its way to you",
        "Delivered": "has been delivered",
        "Cancelled": "has been cancelled",
    }.get(order.status.value)

    if wording is None:
        return False

    body = (
        f"Assalam-u-Alaikum {order.customer_name},\n\n"
        f"Your order {order.order_id_display} {wording}.\n\n"
        f"{_order_summary(order)}\n"
        f"Track it at {settings.base_url}/order-confirmation/{order.order_id_display}?token={tracking_token(order.order_id_display)}\n\n"
        f"Al-Noor Perfumes"
    )
    return _send_email(
        order.customer_email,
        f"Order {order.order_id_display} — {order.status.value}",
        body,
    )


def notify_order_placed(order: Order) -> None:
    """Fire both new-order notifications. Never raises."""
    send_order_confirmation(order)
    send_new_order_alert(order)
