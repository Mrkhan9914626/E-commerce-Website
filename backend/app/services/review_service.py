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
    """Create a review. It stays hidden until an admin approves it."""
    review = Review(
        customer_name=customer_name,
        customer_email=customer_email,
        rating=rating,
        title=title,
        content=content,
        is_approved=False,
    )
    session.add(review)
    session.commit()
    session.refresh(review)
    return review


def get_all_reviews(session: Session) -> list[Review]:
    """Return every review, pending ones first, for the moderation queue."""
    statement = select(Review).order_by(
        Review.is_approved, Review.created_at.desc()
    )
    return list(session.exec(statement).all())


def get_review_by_id(session: Session, review_id: str) -> Optional[Review]:
    return session.get(Review, review_id)


def set_approval(session: Session, review: Review, approved: bool) -> Review:
    review.is_approved = approved
    session.add(review)
    session.commit()
    session.refresh(review)
    return review


def delete_review(session: Session, review: Review) -> None:
    session.delete(review)
    session.commit()
