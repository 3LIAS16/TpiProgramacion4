from sqlmodel import create_engine, Session, SQLModel
from sqlalchemy.orm import sessionmaker

from .config import settings

engine = create_engine(settings.DATABASE_URL, echo=False)

session_factory = sessionmaker(bind=engine, class_=Session, expire_on_commit=False)


def create_all_tables() -> None:
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session