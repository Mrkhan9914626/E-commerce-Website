from fastapi import APIRouter, HTTPException, status, Request, Response
from sqlmodel import select
from pwdlib import PasswordHash
from app.db import SessionDep
from app.auth.jwt import create_access_token, create_refresh_token, verify_token
from app.auth.dependencies import AdminDep
from app.schemas.admin import (
    AdminLoginRequest,
    AdminLoginResponse,
    ChangePasswordRequest,
    TokenRefreshResponse,
    AdminProfile,
)
from app.schemas.error import ErrorResponse
from app.models.admin import Admin
from app.config import settings

password_hash = PasswordHash.recommended()

router = APIRouter(tags=["Admin Auth"])


def _set_auth_cookies(response: Response, admin: Admin) -> None:
    """Issue access + refresh cookies for the given admin."""
    claims = {"sub": admin.id, "tv": admin.token_version}
    response.set_cookie(
        key="access_token",
        value=create_access_token(data=claims),
        max_age=settings.jwt_access_token_expire_minutes * 60,
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
        path="/",
    )
    response.set_cookie(
        key="refresh_token",
        value=create_refresh_token(data=claims),
        max_age=settings.jwt_refresh_token_expire_days * 24 * 60 * 60,
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
        path="/",
    )



@router.post(
    "/api/admin/login",
    response_model=AdminLoginResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Invalid credentials"},
    },
)
def admin_login(
    response: Response,
    login_data: AdminLoginRequest,
    session: SessionDep,
):
    """Admin login. Sets access + refresh tokens as HTTP-only cookies."""
    statement = select(Admin).where(Admin.username == login_data.username)
    admin = session.exec(statement).first()

    if not admin or not password_hash.verify(
        login_data.password, admin.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "UNAUTHORIZED",
                    "message": "Invalid username or password. Check your credentials and try again.",
                }
            },
            headers={"WWW-Authenticate": "Bearer"},
        )

    _set_auth_cookies(response, admin)

    return AdminLoginResponse(
        message="Login successful",
        username=admin.username,
    )


@router.post(
    "/api/admin/refresh",
    response_model=TokenRefreshResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Invalid or expired refresh token"},
    },
)
def refresh_token(request: Request, response: Response, session: SessionDep):
    """Refresh admin access token using the refresh token cookie."""
    refresh_token_cookie = request.cookies.get("refresh_token")
    if not refresh_token_cookie:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "UNAUTHORIZED",
                    "message": "No refresh token found. Please log in again.",
                }
            },
        )

    payload = verify_token(refresh_token_cookie, "refresh")
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "TOKEN_INVALID",
                    "message": "Refresh token is invalid or expired. Please log in again.",
                }
            },
        )

    admin = session.get(Admin, payload.get("sub"))
    if admin is None or payload.get("tv") != admin.token_version:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "TOKEN_REVOKED",
                    "message": "This session has ended. Please log in again.",
                }
            },
        )

    new_access_token = create_access_token(
        data={"sub": admin.id, "tv": admin.token_version}
    )

    response.set_cookie(
        key="access_token",
        value=new_access_token,
        max_age=settings.jwt_access_token_expire_minutes * 60,
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
        path="/",
    )

    return TokenRefreshResponse(message="Token refreshed")


@router.post(
    "/api/admin/change-password",
    response_model=AdminProfile,
    responses={
        400: {"model": ErrorResponse, "description": "Validation error"},
        401: {"description": "Not authenticated"},
    },
)
def change_password(
    response: Response,
    data: ChangePasswordRequest,
    session: SessionDep,
    admin: AdminDep,
):
    """Change admin password and optionally update username."""
    # Verify current password
    if not password_hash.verify(data.current_password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": "Current password is incorrect.",
                }
            },
        )

    # Validate new password
    if len(data.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": "New password must be at least 8 characters long.",
                }
            },
        )

    if password_hash.verify(data.new_password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": {"code": "BAD_REQUEST", "message": "New password must differ from the current password."}},
        )

    # Check for username uniqueness if changing
    if data.new_username and data.new_username != admin.username:
        existing = session.exec(
            select(Admin).where(Admin.username == data.new_username)
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": {
                        "code": "BAD_REQUEST",
                        "message": f"Username '{data.new_username}' is already taken.",
                    }
                },
            )
        admin.username = data.new_username

    admin.password_hash = password_hash.hash(data.new_password)
    admin.must_change_password = False
    # Any session opened with the old password stops working immediately.
    admin.token_version += 1
    session.commit()
    session.refresh(admin)

    # Bumping the version killed every existing token, including this request's.
    # Re-issue for the current session so changing a password does not log the
    # admin out of the browser they are sitting in — other sessions stay dead.
    _set_auth_cookies(response, admin)

    return AdminProfile(
        id=admin.id,
        username=admin.username,
        must_change_password=admin.must_change_password,
    )


@router.post("/api/admin/logout")
def admin_logout(response: Response, session: SessionDep, admin: AdminDep):
    """Admin logout. Clears cookies and invalidates the issued tokens.

    Clearing the cookie alone left the JWT valid for its full lifetime — up to
    seven days for the refresh token.
    """
    admin.token_version += 1
    session.add(admin)
    session.commit()
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out successfully"}


@router.get(
    "/api/admin/me",
    response_model=AdminProfile,
    responses={
        401: {"description": "Not authenticated"},
    },
)
def get_current_admin_profile(admin: AdminDep):
    """Get the currently authenticated admin's profile."""
    return AdminProfile(
        id=admin.id,
        username=admin.username,
        must_change_password=admin.must_change_password,
    )
