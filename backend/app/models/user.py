"""用户模型"""
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from app.db.session import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(10), default="user", nullable=False)  # admin | user
    is_active = Column(Boolean, default=True)
    nickname = Column(String(50), default="")  # 昵称
    avatar_url = Column(String(500), default="")  # 头像URL
    bio = Column(Text, default="")  # 个人简介/备注
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<User(id={self.id}, username={self.username}, role={self.role})>"
