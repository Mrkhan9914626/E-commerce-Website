import pytest
from sqlmodel import SQLModel, create_engine, Session
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from app.main import app
from app.db import get_session
from app.middleware.rate_limit import RateLimitMiddleware


@pytest.fixture(autouse=True)
def _disable_rate_limit():
    """Disable rate limiting for all tests by replacing dispatch with a no-op."""
    original = RateLimitMiddleware.dispatch

    async def noop_dispatch(self, request, call_next):
        return await call_next(request)

    RateLimitMiddleware.dispatch = noop_dispatch
    yield
    RateLimitMiddleware.dispatch = original


@pytest.fixture(name="session")
def session_fixture():
    """Create an in-memory SQLite engine that works across threads.

    Uses StaticPool so every thread shares the same connection (otherwise
    in-memory SQLite creates a new empty database per-thread), and
    check_same_thread=False so the connection can be reused by the
    TestClient thread pool.
    """
    engine = create_engine(
        "sqlite:///:memory:",
        echo=False,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


@pytest.fixture(name="client")
def client_fixture(session: Session):
    def get_session_override():
        yield session

    app.dependency_overrides[get_session] = get_session_override
    client = TestClient(app)
    client.headers["Origin"] = "http://testserver"
    yield client
    app.dependency_overrides.clear()
