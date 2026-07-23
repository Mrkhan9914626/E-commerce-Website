from pydantic import BaseModel
from typing import Optional


class AdminLoginRequest(BaseModel):
    username: str
    password: str


class AdminLoginResponse(BaseModel):
    message: str
    username: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
    new_username: Optional[str] = None


class TokenRefreshResponse(BaseModel):
    message: str


class AdminProfile(BaseModel):
    id: str
    username: str
    must_change_password: bool


class AdminCreateProductRequest(BaseModel):
    name: str
    description: Optional[str] = None
    stock_quantity: int = 0
    variants: str = "[]"  # JSON string of variant objects


class AdminUpdateProductRequest(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    stock_quantity: Optional[int] = None
    variants: Optional[str] = None  # JSON string of variant objects
