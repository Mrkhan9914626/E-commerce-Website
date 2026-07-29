from fastapi import APIRouter, status
from app.db import SessionDep
from app.schemas.contact import ContactFormRequest, ContactMessageResponse
from app.services import contact_service

router = APIRouter(tags=["Contact"])


@router.post(
    "/api/contact",
    response_model=ContactMessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_contact_form(
    form_data: ContactFormRequest,
    session: SessionDep,
):
    """Submit a contact form message."""
    msg = contact_service.create_contact_message(
        session=session,
        name=form_data.name,
        phone=form_data.phone,
        email=form_data.email,
        subject=form_data.subject,
        message=form_data.message,
    )
    return ContactMessageResponse(
        id=msg.id,
        name=msg.name,
        phone=msg.phone,
        email=msg.email,
        subject=msg.subject,
        message=msg.message,
        created_at=msg.created_at,
    )
