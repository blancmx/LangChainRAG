"""聊天相关请求/响应 Schema"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ConversationCreate(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None


class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None


class ConversationResponse(BaseModel):
    id: int
    title: str
    notes: str = ""
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ConversationListItem(BaseModel):
    id: int
    title: str
    notes: str = ""
    message_count: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class MessageSend(BaseModel):
    content: str = Field(..., min_length=1, description="消息内容")


class SourceItem(BaseModel):
    doc_name: str
    content: str
    score: float


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    role: str
    content: str
    sources: Optional[List[SourceItem]] = None
    feedback: int = 0
    created_at: datetime

    model_config = {"from_attributes": True}


class MessageFeedback(BaseModel):
    feedback: int = Field(..., ge=-1, le=1, description="反馈: 1赞 -1踩 0取消")


class Pagination(BaseModel):
    page: int = 1
    page_size: int = 20
    total: int = 0


class MessagePage(BaseModel):
    items: List[MessageResponse]
    pagination: Pagination


class ConversationPage(BaseModel):
    items: List[ConversationListItem]
    pagination: Pagination
