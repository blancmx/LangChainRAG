"""会话管理服务"""
import json
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.models.conversation import Conversation
from app.models.message import Message


async def auto_title(conversation_id: int, db: AsyncSession) -> str:
    """根据第一条用户消息自动生成会话标题"""
    result = await db.execute(
        select(Message)
        .where(
            Message.conversation_id == conversation_id,
            Message.role == "user",
        )
        .order_by(Message.created_at)
        .limit(1)
    )
    first_msg = result.scalar_one_or_none()
    if first_msg and first_msg.content:
        title = first_msg.content.strip()[:50]
        if len(first_msg.content) > 50:
            title += "..."
        return title
    return "新对话"


async def save_message(
    conversation_id: int,
    role: str,
    content: str,
    sources: Optional[list] = None,
    db: Optional[AsyncSession] = None,
) -> Message:
    """保存消息到数据库"""
    msg = Message(
        conversation_id=conversation_id,
        role=role,
        content=content,
        sources=json.dumps(sources, ensure_ascii=False) if sources else None,
    )
    db.add(msg)

    # 更新会话时间
    result = await db.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conv = result.scalar_one_or_none()
    if conv:
        conv.updated_at = None  # 触发 onupdate

    await db.commit()
    await db.refresh(msg)
    return msg
