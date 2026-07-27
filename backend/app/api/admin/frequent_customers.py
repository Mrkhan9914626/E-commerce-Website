from fastapi import APIRouter, Query
from app.db import SessionDep
from app.auth.dependencies import AdminDep
from app.schemas.frequent_customer import FrequentCustomer
from app.services import frequent_customer_service

router = APIRouter(tags=["Admin Frequent Customers"])


@router.get(
    "/api/admin/frequent-customers",
    response_model=list[FrequentCustomer],
)
def list_frequent_customers(
    min_orders: int = Query(default=2, ge=1, description="Minimum number of orders"),
    session: SessionDep = SessionDep,
    admin: AdminDep = AdminDep,
):
    """List customers who have placed at least `min_orders` orders."""
    return frequent_customer_service.get_frequent_customers(session, min_orders)
