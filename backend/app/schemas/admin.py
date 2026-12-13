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
