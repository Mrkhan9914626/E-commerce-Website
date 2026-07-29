from sqlmodel import Session, select
from app.models.contact import ContactMessage


def create_contact_message(
    session: Session,
    name: str,
    message: str,
    phone: str | None = None,
    email: str | None = None,
    subject: str | None = None,
) -> ContactMessage:
    contact_msg = ContactMessage(
        name=name,
        phone=phone,
        email=email,
        subject=subject,
        message=message,
    )
    session.add(contact_msg)
    session.commit()
    session.refresh(contact_msg)
    return contact_msg


def get_all_messages(session: Session) -> list[ContactMessage]:
    statement = select(ContactMessage).order_by(ContactMessage.created_at.desc())
    return session.exec(statement).all()


def get_message_by_id(session: Session, message_id: str) -> ContactMessage | None:
    return session.get(ContactMessage, message_id)


def delete_message(session: Session, message_id: str) -> bool:
    msg = session.get(ContactMessage, message_id)
    if not msg:
        return False
    session.delete(msg)
    session.commit()
    return True
