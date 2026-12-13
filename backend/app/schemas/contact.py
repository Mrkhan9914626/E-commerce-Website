from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class ContactFormRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str | None = Field(default=None, max_length=30)
    email: EmailStr | None = None
    subject: str | None = Field(default=None, max_length=200)
    message: str = Field(min_length=10, max_length=2000)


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
