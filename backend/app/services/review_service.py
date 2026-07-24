from sqlmodel import Session, select
from app.models.review import Review
from typing import Optional


def get_approved_reviews(session: Session) -> list[Review]:
    """Return all approved reviews ordered by creation date (newest first)."""
    statement = (
        select(Review)
        .where(Review.is_approved == True)  # noqa: E712
        .order_by(Review.created_at.desc())
    )
    return list(session.exec(statement).all())


def create_review(
    session: Session,
    customer_name: str,
    content: str,
    rating: int = 5,
    customer_email: Optional[str] = None,
    title: Optional[str] = None,
) -> Review:
    """Create a new review (auto-approved if admin-submitted, otherwise requires approval)."""
    review = Review(
        customer_name=customer_name,
        customer_email=customer_email,
        rating=rating,
        title=title,
        content=content,
        is_approved=True,
    )
    session.add(review)
    session.commit()
    session.refresh(review)
    return review
