from typing import Annotated

from fastapi import Depends
from sqlmodel import Session, create_engine

from app.config import settings

# pool_pre_ping validates a connection before handing it out: managed Postgres
# providers drop idle connections, and without this the first request after a
# quiet period fails with an opaque 500.
engine = create_engine(
    settings.database_url,
    echo=False,
    pool_pre_ping=True,
    pool_recycle=300,
    pool_size=5,
    max_overflow=10,
)


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
