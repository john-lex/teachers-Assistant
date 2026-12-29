from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings


class Base(DeclarativeBase):
    pass


def _build_engine_kwargs(database_url: str) -> dict:
    kwargs: dict = {'pool_pre_ping': True}
    if database_url.startswith('sqlite'):
        kwargs['connect_args'] = {'check_same_thread': False}
    else:
        kwargs['pool_size'] = 10
        kwargs['max_overflow'] = 20
        kwargs['pool_recycle'] = 1800
    return kwargs


_database_url = settings().database_url
engine = create_engine(_database_url, **_build_engine_kwargs(_database_url))

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)


def get_db():
    with SessionLocal() as db:
        yield db
