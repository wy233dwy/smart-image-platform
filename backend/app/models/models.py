from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean
from sqlalchemy.sql import func
from app.database import Base


class Task(Base):
    __tablename__ = "task"

    id = Column(String(50), primary_key=True)
    task_type = Column(String(50), nullable=False)
    status = Column(String(20), default="pending")
    params = Column(Text, nullable=True)
    input_path = Column(String(500), nullable=True)
    output_path = Column(String(500), nullable=True)
    error_msg = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    completed_at = Column(DateTime, nullable=True)
    duration_ms = Column(Integer, nullable=True)


class PromptTemplate(Base):
    __tablename__ = "prompt_template"

    id = Column(Integer, primary_key=True, autoincrement=True)
    category = Column(String(50), nullable=False)
    name = Column(String(100), nullable=False)
    prompt_zh = Column(Text, nullable=False)
    prompt_en = Column(Text, nullable=False)
    negative_prompt = Column(Text, default="")
    thumbnail = Column(String(500), nullable=True)
    is_builtin = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
