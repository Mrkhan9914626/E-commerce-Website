from pydantic import BaseModel
from datetime import datetime


class ContactFormRequest(BaseModel):
    name: str
    phone: str | None = None
    email: str | None = None
    subject: str | None = None
    message: str


class ContactMessageResponse(BaseModel):
    id: str
    name: str
    phone: str | None = None
    email: str | None = None
    subject: str | None = None
    message: str
    created_at: datetime


class ContactMessageSummary(BaseModel):
    id: str
    name: str
    email: str | None = None
    phone: str | None = None
    subject: str | None = None
    created_at: datetime
