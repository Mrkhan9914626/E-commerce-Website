from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class ReviewResponse(BaseModel):
    id: str
    customer_name: str
    rating: int
    title: Optional[str] = None
    content: str
    created_at: datetime


class ReviewCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=100)
    customer_email: Optional[EmailStr] = None
    rating: int = Field(default=5, ge=1, le=5)
    title: Optional[str] = Field(default=None, max_length=200)
    content: str = Field(min_length=10, max_length=2000)


class ReviewModerationItem(ReviewResponse):
    """Review as shown in the admin moderation queue."""

    is_approved: bool
    customer_email: Optional[str] = None


class ReviewApprovalRequest(BaseModel):
    is_approved: bool
