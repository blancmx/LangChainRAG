"""系统信息 & 用户统计 API"""
import time
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.deps import get_current_user, get_admin_user
from app.core.config import settings
from app.db.session import get_db
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.document import Document

router = APIRouter(prefix="/api/system", tags=["系统"])

# 启动时间戳
_start_time = time.time()


@router.get("/info")
async def system_info(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """获取系统公开信息（不含密钥）"""
    # 文档总数
    doc_count_q = select(func.count()).select_from(Document)
    doc_count = (await db.execute(doc_count_q)).scalar()

    # 用户总数（仅管理员可查）
    user_count = 0
    if current_user.role == "admin":
        user_q = select(func.count()).select_from(User)
        user_count = (await db.execute(user_q)).scalar()

    return {
        "version": "1.0.0",
        "llm_provider": settings.llm_provider,
        "llm_model": settings.openai_model if settings.llm_provider == "openai" else settings.ollama_model,
        "embedding_provider": settings.embedding_provider,
        "embedding_model": settings.embedding_model,
        "total_documents": doc_count or 0,
        "total_users": user_count,
        "server_uptime_seconds": int(time.time() - _start_time),
    }


@router.get("/stats")
async def user_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """获取当前用户的使用统计"""
    # 会话数
    conv_count_q = select(func.count()).select_from(Conversation).where(
        Conversation.user_id == current_user.id
    )
    conv_count = (await db.execute(conv_count_q)).scalar() or 0

    # 消息总数
    msg_count_q = (
        select(func.count())
        .select_from(Message)
        .join(Conversation)
        .where(Conversation.user_id == current_user.id)
    )
    msg_count = (await db.execute(msg_count_q)).scalar() or 0

    # 用户消息数（自己发的）
    user_msg_q = (
        select(func.count())
        .select_from(Message)
        .join(Conversation)
        .where(
            Conversation.user_id == current_user.id,
            Message.role == "user",
        )
    )
    user_msg = (await db.execute(user_msg_q)).scalar() or 0

    # AI 消息数
    ai_msg = msg_count - user_msg

    # 最新活动时间
    last_active_q = (
        select(Conversation.updated_at)
        .where(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
        .limit(1)
    )
    result = await db.execute(last_active_q)
    last_active = result.scalar()

    return {
        "total_conversations": conv_count,
        "total_messages": msg_count,
        "user_messages": user_msg,
        "assistant_messages": max(ai_msg, 0),
        "last_active_at": last_active.isoformat() if last_active else None,
        "account_created_at": current_user.created_at.isoformat() if current_user.created_at else None,
    }
