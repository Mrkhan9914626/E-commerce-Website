from fastapi import APIRouter, HTTPException, status
from app.db import SessionDep
from app.auth.dependencies import AdminDep
from app.schemas.contact import ContactMessageSummary, ContactMessageResponse
from app.schemas.error import ErrorResponse
from app.services import contact_service

router = APIRouter(tags=["Admin Contact Messages"])


@router.get(
    "/api/admin/contact-messages",
    response_model=list[ContactMessageSummary],
)
def admin_list_messages(
    session: SessionDep,
    admin: AdminDep,
):
    """List all contact messages (newest first)."""
    messages = contact_service.get_all_messages(session)
    return [
        ContactMessageSummary(
            id=m.id,
            name=m.name,
            email=m.email,
            phone=m.phone,
            subject=m.subject,
            created_at=m.created_at,
        )
        for m in messages
    ]


@router.get(
    "/api/admin/contact-messages/{message_id}",
    response_model=ContactMessageResponse,
    responses={
        404: {"model": ErrorResponse, "description": "Message not found"},
    },
)
def admin_get_message(
    message_id: str,
    session: SessionDep,
    admin: AdminDep,
):
    """Get full contact message details."""
    msg = contact_service.get_message_by_id(session, message_id)
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Contact message with id={message_id} not found",
                }
            },
        )
    return ContactMessageResponse(
        id=msg.id,
        name=msg.name,
        email=msg.email,
        phone=msg.phone,
        subject=msg.subject,
        message=msg.message,
        created_at=msg.created_at,
    )


@router.delete(
    "/api/admin/contact-messages/{message_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={
        404: {"model": ErrorResponse, "description": "Message not found"},
    },
)
def admin_delete_message(
    message_id: str,
    session: SessionDep,
    admin: AdminDep,
):
    """Delete a contact message."""
    deleted = contact_service.delete_message(session, message_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Contact message with id={message_id} not found",
                }
            },
        )
