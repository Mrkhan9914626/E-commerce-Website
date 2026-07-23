from pydantic import BaseModel
from datetime import datetime


class ContactFormRequest(BaseModel):
    name: str
    email: str
    subject: str
    message: str


class ContactMessageResponse(BaseModel):
    id: str
    name: str
    email: str
    subject: str
    message: str
    created_at: datetime


class ContactMessageSummary(BaseModel):
    id: str
    name: str
    email: str
    subject: str
    created_at: datetime
