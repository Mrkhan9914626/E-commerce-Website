from typing import Annotated
from fastapi import Depends, Request, HTTPException, status
from sqlmodel import Session
from app.auth.jwt import verify_token
from app.db import SessionDep
from app.models.admin import Admin


def get_current_admin(request: Request, session: SessionDep) -> Admin:
    """Dependency to get the current authenticated admin from access_token cookie."""
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "UNAUTHORIZED",
                    "message": "Not authenticated. Provide a valid access_token cookie.",
                }
            },
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = verify_token(token, "access")
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "TOKEN_INVALID",
                    "message": "Access token is invalid or expired. Log in again to get a new one.",
                }
            },
        )

    admin_id = payload.get("sub")
    if not admin_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "TOKEN_MALFORMED",
                    "message": "Access token is missing the subject claim. Token may be corrupted.",
                }
            },
        )

    admin = session.get(Admin, admin_id)
    if admin is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "error": {
                    "code": "ADMIN_NOT_FOUND",
                    "message": f"Admin with id={admin_id} no longer exists in the system.",
                }
            },
        )
    return admin


AdminDep = Annotated[Admin, Depends(get_current_admin)]
