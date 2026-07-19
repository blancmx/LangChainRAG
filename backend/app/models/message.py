"""消息模型"""
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, SmallInteger
from app.db.session import Base


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False, index=True)
    role = Column(String(10), nullable=False)  # user | assistant
    content = Column(Text, nullable=False)
    sources = Column(Text, nullable=True)  # JSON string: [{"doc_name": ..., "content": ..., "score": ...}]
    feedback = Column(SmallInteger, default=0)  # 1: 赞, -1: 踩, 0: 无
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    def __repr__(self):
        return f"<Message(id={self.id}, role={self.role}, len={len(self.content) if self.content else 0})>"
