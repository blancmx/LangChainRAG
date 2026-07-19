"""聊天相关 API（会话 + 消息）"""
import json
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.schemas.chat import (
    ConversationCreate, ConversationUpdate, ConversationResponse,
    ConversationListItem, MessageSend, MessageResponse,
    SourceItem, MessageFeedback, MessagePage, ConversationPage,
    Pagination,
)
from app.services.rag.engine import rag_query, rag_query_stream
from app.services.conversation import save_message, auto_title

router = APIRouter(prefix="/api", tags=["聊天"])


# ─── 会话管理 ───


@router.get("/conversations", response_model=ConversationPage)
async def list_conversations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """获取会话列表（分页）"""
    # 总数
    count_q = select(func.count()).select_from(Conversation).where(
        Conversation.user_id == current_user.id
    )
    total = (await db.execute(count_q)).scalar()

    # 列表 + 消息数（JOIN 子查询，避免 N+1）
    msg_subq = (
        select(Message.conversation_id, func.count().label("cnt"))
        .group_by(Message.conversation_id)
        .subquery()
    )
    q = (
        select(Conversation, msg_subq.c.cnt)
        .outerjoin(msg_subq, Conversation.id == msg_subq.c.conversation_id)
        .where(Conversation.user_id == current_user.id)
        .order_by(desc(Conversation.updated_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    result = await db.execute(q)
    rows = result.all()

    items = []
    for conv, cnt in rows:
        items.append(ConversationListItem(
            id=conv.id,
            title=conv.title,
            message_count=cnt or 0,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
        ))

    return ConversationPage(
        items=items,
        pagination=Pagination(page=page, page_size=page_size, total=total),
    )


@router.post("/conversations", response_model=ConversationResponse)
async def create_conversation(
    data: ConversationCreate = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """创建新会话"""
    if data is None:
        data = ConversationCreate()
    conv = Conversation(
        user_id=current_user.id,
        title=data.title or "新对话",
        notes=data.notes or "",
    )
    db.add(conv)
    await db.commit()
    await db.refresh(conv)
    return conv


@router.delete("/conversations/{conv_id}")
async def delete_conversation(
    conv_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """删除会话"""
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conv_id,
            Conversation.user_id == current_user.id,
        )
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="会话不存在")
    await db.delete(conv)
    await db.commit()
    return {"message": "会话已删除"}


@router.put("/conversations/{conv_id}", response_model=ConversationResponse)
async def update_conversation(
    conv_id: int,
    data: ConversationUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """更新会话"""
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conv_id,
            Conversation.user_id == current_user.id,
        )
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="会话不存在")
    if data.title is not None:
        conv.title = data.title
    if data.notes is not None:
        conv.notes = data.notes
    await db.commit()
    await db.refresh(conv)
    return conv


# ─── 消息管理 ───


@router.get("/conversations/{conv_id}/messages", response_model=MessagePage)
async def list_messages(
    conv_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """获取会话消息历史（分页，按时间正序）"""
    # 验证会话归属
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conv_id,
            Conversation.user_id == current_user.id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="会话不存在")

    # 总数
    count_q = select(func.count()).select_from(Message).where(
        Message.conversation_id == conv_id
    )
    total = (await db.execute(count_q)).scalar()

    # 消息列表（正序）
    q = (
        select(Message)
        .where(Message.conversation_id == conv_id)
        .order_by(Message.created_at)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    result = await db.execute(q)
    messages = result.scalars().all()

    items = []
    for msg in messages:
        sources = None
        if msg.sources:
            try:
                raw = json.loads(msg.sources)
                sources = [SourceItem(**s) for s in raw]
            except (json.JSONDecodeError, TypeError):
                pass
        items.append(MessageResponse(
            id=msg.id,
            conversation_id=msg.conversation_id,
            role=msg.role,
            content=msg.content,
            sources=sources,
            feedback=msg.feedback,
            created_at=msg.created_at,
        ))

    return MessagePage(
        items=items,
        pagination=Pagination(page=page, page_size=page_size, total=total),
    )


@router.post("/messages/{msg_id}/feedback")
async def message_feedback(
    msg_id: int,
    data: MessageFeedback,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """消息反馈（赞/踩）"""
    result = await db.execute(
        select(Message).join(Conversation).where(
            Message.id == msg_id,
            Conversation.user_id == current_user.id,
        )
    )
    msg = result.scalar_one_or_none()
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="消息不存在")
    msg.feedback = data.feedback
    await db.commit()
    return {"message": "反馈已提交"}


# ─── 流式问答 ───


@router.post("/conversations/{conv_id}/messages")
async def send_message(
    conv_id: int,
    data: MessageSend,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """发送消息并获取 RAG 回答（SSE 流式）"""
    # 验证会话归属
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conv_id,
            Conversation.user_id == current_user.id,
        )
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="会话不存在")

    # 保存用户消息
    await save_message(conv_id, "user", data.content, db=db)

    # 自动生成会话标题（如果是第一条消息）
    if conv.title == "新对话":
        new_title = await auto_title(conv_id, db)
        conv.title = new_title
        await db.commit()

    # 流式 RAG 回答
    async def event_stream():
        full_answer = ""
        sources_data = None

        async for event in rag_query_stream(data.content):
            yield event
            # 解析事件内容用于保存
            try:
                prefix = "data: "
                if event.startswith(prefix):
                    payload = json.loads(event[len(prefix):].strip())
                    if payload["type"] == "token":
                        full_answer += payload["content"]
                    elif payload["type"] == "sources":
                        sources_data = payload["sources"]
                    elif payload["type"] == "done":
                        # 保存 AI 回答到数据库
                        await save_message(
                            conv_id, "assistant", full_answer,
                            sources=sources_data, db=db,
                        )
            except (json.JSONDecodeError, KeyError):
                pass

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/conversations/search")
async def search_conversations(
    q: str = Query(..., min_length=1),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """搜索会话和消息"""
    # 搜索标题匹配的会话
    conv_q = (
        select(Conversation)
        .where(
            Conversation.user_id == current_user.id,
            Conversation.title.ilike(f"%{q}%"),
        )
        .order_by(desc(Conversation.updated_at))
        .limit(10)
    )
    conv_result = await db.execute(conv_q)
    conversations = conv_result.scalars().all()

    # 搜索消息内容匹配的会话
    msg_q = (
        select(Conversation)
        .join(Message)
        .where(
            Conversation.user_id == current_user.id,
            Message.content.ilike(f"%{q}%"),
        )
        .order_by(desc(Conversation.updated_at))
        .limit(10)
    )
    msg_result = await db.execute(msg_q)
    msg_convs = msg_result.scalars().all()

    # 合并去重
    seen = set()
    items = []
    for conv in conversations + msg_convs:
        if conv.id not in seen:
            seen.add(conv.id)
            msg_count_q = select(func.count()).select_from(Message).where(
                Message.conversation_id == conv.id
            )
            msg_count = (await db.execute(msg_count_q)).scalar()
            items.append(ConversationListItem(
                id=conv.id,
                title=conv.title,
                message_count=msg_count,
                created_at=conv.created_at,
                updated_at=conv.updated_at,
            ))

    return {"items": items}
