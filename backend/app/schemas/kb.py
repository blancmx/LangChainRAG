"""知识库相关请求/响应 Schema"""
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class DocumentResponse(BaseModel):
    id: int
    filename: str
    file_type: str
    file_size: int
    chunk_count: int
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DocumentDetail(DocumentResponse):
    doc_metadata: Optional[str] = None
    uploaded_by: int

    model_config = {"from_attributes": True}


class DocumentPage(BaseModel):
    items: List[DocumentResponse]
    total: int
    page: int
    page_size: int


class KBStats(BaseModel):
    total_documents: int
    total_chunks: int
    ready_count: int
    processing_count: int
    failed_count: int
    total_size: int
