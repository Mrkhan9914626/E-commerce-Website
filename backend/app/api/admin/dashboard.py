from fastapi import APIRouter
from app.db import SessionDep
from app.auth.dependencies import AdminDep
from app.schemas.dashboard import DashboardResponse
from app.services import dashboard_service

router = APIRouter(tags=["Admin Dashboard"])


@router.get("/api/admin/dashboard", response_model=DashboardResponse)
def get_dashboard(
    session: SessionDep,
    admin: AdminDep,
):
    """Get all dashboard data: KPIs, revenue chart, recent orders, unread count."""
    return dashboard_service.get_dashboard_data(session)
