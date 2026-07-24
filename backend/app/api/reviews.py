from fastapi import APIRouter, status
from app.db import SessionDep
from app.services import review_service
from app.schemas.review import ReviewResponse, ReviewCreate

router = APIRouter(tags=["Reviews"])


@router.get(
    "/api/reviews",
    response_model=list[ReviewResponse],
)
def list_reviews(session: SessionDep):
    """Return all approved reviews, newest first."""
    reviews = review_service.get_approved_reviews(session)
    return [
        ReviewResponse(
            id=r.id,
            customer_name=r.customer_name,
            rating=r.rating,
            title=r.title,
            content=r.content,
            created_at=r.created_at,
        )
        for r in reviews
    ]


@router.post(
    "/api/reviews",
    response_model=ReviewResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_review(body: ReviewCreate, session: SessionDep):
    """Submit a new customer review (requires admin approval before display)."""
    review = review_service.create_review(
        session=session,
        customer_name=body.customer_name,
        content=body.content,
        rating=body.rating,
        customer_email=body.customer_email,
        title=body.title,
    )
    return ReviewResponse(
        id=review.id,
        customer_name=review.customer_name,
        rating=review.rating,
        title=review.title,
        content=review.content,
        created_at=review.created_at,
    )
