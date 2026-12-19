import os
from sqlalchemy import MetaData, create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from sqlalchemy.pool import NullPool

# Defaults to SQLite so you can run and test immediately.
# Postgres (e.g. Supabase): paste the connection string as DATABASE_URL; postgres:// URLs are accepted as-is.
# MySQL also works: mysql+pymysql://user:password@host:3306/lostfound
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./lostfound.db")


def normalize_url(url: str) -> str:
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


assert normalize_url("postgres://u:p@h:6543/db") == "postgresql+psycopg://u:p@h:6543/db"
assert normalize_url("sqlite:///./x.db") == "sqlite:///./x.db"

DATABASE_URL = normalize_url(DATABASE_URL)
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
elif DATABASE_URL.startswith("postgresql"):
    # Serverless: no pool kept between calls, and no prepared statements (Supabase's pooler can't hold them).
    engine = create_engine(DATABASE_URL, poolclass=NullPool, connect_args={"prepare_threshold": None})
else:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


# On Postgres the tables live in their own schema, so they can share a database (e.g. an existing
# Supabase project) without clashing, and stay out of the `public` schema that Supabase's Data API exposes.
SCHEMA = os.getenv("DB_SCHEMA", "lostfound") if DATABASE_URL.startswith("postgresql") else None


class Base(DeclarativeBase):
    metadata = MetaData(schema=SCHEMA)


def init_db():
    with engine.begin() as conn:
        if SCHEMA:
            conn.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{SCHEMA}"'))
        Base.metadata.create_all(bind=conn)


_ready = False


class DatabaseUnavailable(RuntimeError):
    pass


def describe_db_error(e: Exception) -> str:
    """A reason safe to show publicly: never echoes the connection string (it holds the password)."""
    msg = str(e).lower()
    if "password authentication failed" in msg:
        return "the database password in DATABASE_URL is wrong"
    if "could not translate host" in msg or "name or service not known" in msg or "nodename nor servname" in msg:
        return "the host in DATABASE_URL can't be found"
    if "tenant or user not found" in msg:
        return "the user in DATABASE_URL doesn't match the project (use the pooler URI as copied)"
    if "timeout" in msg or "timed out" in msg:
        return "the database didn't answer in time (is the Supabase project paused?)"
    if type(e).__name__ in ("ArgumentError", "ValueError"):
        return "DATABASE_URL can't be read (if the password has symbols like @ # / ?, URL-encode them)"
    return "connection failed (" + type(e).__name__ + ")"


def ensure_db():
    """Create the schema and tables on first use, so a bad DATABASE_URL gives a clear error instead of a crash."""
    global _ready
    if _ready:
        return
    try:
        init_db()
    except Exception as e:
        print("Database init failed:", repr(e))  # shows up in the host's logs
        raise DatabaseUnavailable("Can't reach the database: " + describe_db_error(e) + ".") from e
    _ready = True


def get_db():
    ensure_db()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
