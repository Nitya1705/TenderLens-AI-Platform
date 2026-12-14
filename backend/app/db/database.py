"""Database engine initialization with PostgreSQL primary and SQLite dev fallback."""

import logging
from typing import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base, Session

from app.core.config import settings

logger = logging.getLogger("tenderlens.db")


def _build_engine():
    """Attempt PostgreSQL connection first; fall back to local SQLite if unavailable."""
    primary_url = settings.DATABASE_URL
    if primary_url.startswith("postgresql"):
        try:
            pg_engine = create_engine(
                primary_url,
                pool_pre_ping=True,
                connect_args={"connect_timeout": 3},
            )
            with pg_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Connected to PostgreSQL database.")
            return pg_engine, "postgresql", None
        except Exception as exc:
            logger.warning(
                "PostgreSQL unavailable (%s). Falling back to local SQLite at %s",
                exc,
                settings.SQLITE_FALLBACK_URL,
            )
            fallback_engine = create_engine(
                settings.SQLITE_FALLBACK_URL,
                connect_args={"check_same_thread": False},
            )
            return fallback_engine, "sqlite", str(exc)

    engine_instance = create_engine(
        primary_url,
        connect_args={"check_same_thread": False} if primary_url.startswith("sqlite") else {},
    )
    dialect = "sqlite" if primary_url.startswith("sqlite") else "postgresql"
    return engine_instance, dialect, None


engine, ACTIVE_DB_DIALECT, DB_FALLBACK_REASON = _build_engine()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
