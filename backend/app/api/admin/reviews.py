from fastapi import APIRouter, HTTPException, status

from app.auth.dependencies import AdminDep
from app.db import SessionDep
from app.schemas.error import ErrorResponse
from app.schemas.review import ReviewApprovalRequest, ReviewModerationItem
from app.services import review_service

router = APIRouter(tags=["Admin Reviews"])


def _to_item(review) -> ReviewModerationItem:
    return ReviewModerationItem(
        id=review.id,
        customer_name=review.customer_name,
        customer_email=review.customer_email,
        rating=review.rating,
        title=review.title,
        content=review.content,
        is_approved=review.is_approved,
        created_at=review.created_at,
    )


def _get_or_404(session, review_id: str):
    review = review_service.get_review_by_id(session, review_id)
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "RESOURCE_NOT_FOUND",
                    "message": f"Review with id={review_id} not found",
                }
            },
        )
    return review


@router.get("/api/admin/reviews", response_model=list[ReviewModerationItem])
def admin_list_reviews(session: SessionDep, admin: AdminDep):
    """List every review, pending ones first, for moderation."""
    return [_to_item(r) for r in review_service.get_all_reviews(session)]


@router.patch(
    "/api/admin/reviews/{review_id}",
    response_model=ReviewModerationItem,
    responses={404: {"model": ErrorResponse, "description": "Review not found"}},
)
def admin_set_review_approval(
    review_id: str,
    body: ReviewApprovalRequest,
    session: SessionDep,
    admin: AdminDep,
):
    """Publish a review to the storefront, or take a published one down."""
    review = _get_or_404(session, review_id)
    return _to_item(review_service.set_approval(session, review, body.is_approved))


@router.delete(
    "/api/admin/reviews/{review_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"model": ErrorResponse, "description": "Review not found"}},
)
def admin_delete_review(review_id: str, session: SessionDep, admin: AdminDep):
    """Permanently delete a review."""
    review_service.delete_review(session, _get_or_404(session, review_id))
    return None
