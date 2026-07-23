from pydantic import BaseModel
from typing import Optional


class ErrorDetail(BaseModel):
    """A single error with machine-readable code and human-readable message."""
    code: str
    message: str
    field: Optional[str] = None
    suggested_value: Optional[str] = None


class ErrorResponse(BaseModel):
    """Envelope wrapping all error information."""
    error: ErrorDetail
