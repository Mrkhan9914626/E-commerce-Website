from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ReviewResponse(BaseModel):
    id: str
    customer_name: str
    rating: int
    title: Optional[str] = None
    content: str
    created_at: datetime


class ReviewCreate(BaseModel):
    customer_name: str
    customer_email: Optional[str] = None
    rating: int = 5
    title: Optional[str] = None
    content: str
