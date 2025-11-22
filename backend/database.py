from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# SQLite database - use environment variable or default path
# In Docker, we use /app/data directory for persistence
db_path = os.getenv("DATABASE_URL", "sqlite:///./moviemate.db")
# Ensure data directory exists for Docker
if "/data/" in db_path:
    os.makedirs("/app/data", exist_ok=True)
SQLALCHEMY_DATABASE_URL = db_path

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

