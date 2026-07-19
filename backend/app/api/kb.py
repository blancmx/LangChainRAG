"""知识库管理 API（管理员专用）"""
import os
import json
import asyncio
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from app.core.deps import get_admin_user
from app.core.config import settings
from app.db.session import get_db
from app.models.user import User
from app.models.document import Document
from app.schemas.kb import DocumentResponse, DocumentDetail, DocumentPage, KBStats
from app.services.document_processor import process_document
from app.services.vector_store import insert_chunks, delete_by_doc_id, clear_all

router = APIRouter(prefix="/api/kb", tags=["知识库"])


async def _process_doc_task(doc_id: int):
    """后台处理文档任务"""
    # 获取新的数据库会话
    from app.db.session import async_session_factory
    async with async_session_factory() as db:
        result = await db.execute(select(Document).where(Document.id == doc_id))
        doc = result.scalar_one_or_none()
        if not doc:
            return

        try:
            # 处理文档
            chunks = await process_document(doc.file_path, doc.file_type, doc.filename)
            if not chunks:
                doc.status = "failed"
                await db.commit()
                return

            # 插入向量库
            chunk_count = len(chunks)
            inserted = await insert_chunks(chunks, doc.id, doc.filename)

            # 更新文档状态
            doc.status = "ready"
            doc.chunk_count = inserted
            doc.doc_metadata = json.dumps({
                "chunk_size": settings.chunk_size,
                "chunk_overlap": settings.chunk_overlap,
                "total_chunks": chunk_count,
            }, ensure_ascii=False)
            await db.commit()
            print(f"[OK] 文档处理完成: {doc.filename} ({inserted} chunks)")
        except Exception as e:
            doc.status = "failed"
            doc.doc_metadata = json.dumps({"error": str(e)}, ensure_ascii=False)
            await db.commit()
            print(f"[ERR] 文档处理失败: {doc.filename} - {e}")


@router.get("/documents", response_model=DocumentPage)
async def list_documents(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """获取文档列表（分页）"""
    count_q = select(func.count()).select_from(Document)
    total = (await db.execute(count_q)).scalar()

    q = (
        select(Document)
        .order_by(desc(Document.created_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    result = await db.execute(q)
    documents = result.scalars().all()

    items = [DocumentResponse(
        id=d.id,
        filename=d.filename,
        file_type=d.file_type,
        file_size=d.file_size,
        chunk_count=d.chunk_count,
        status=d.status,
        created_at=d.created_at,
    ) for d in documents]

    return DocumentPage(items=items, total=total, page=page, page_size=page_size)


@router.post("/upload")
async def upload_documents(
    files: list[UploadFile] = File(...),
    background_tasks: BackgroundTasks = None,
    current_user: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """上传文档（支持批量），上传后自动处理"""
    os.makedirs(settings.upload_dir, exist_ok=True)
    results = []

    for file in files:
        # 验证文件类型
        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
        if ext not in settings.supported_file_types:
            results.append({
                "filename": file.filename,
                "status": "error",
                "message": f"不支持的文件类型: .{ext}，支持: {', '.join(settings.supported_file_types)}",
            })
            continue

        # 保存文件
        file_path = os.path.join(settings.upload_dir, file.filename)
        content = await file.read()

        # 检查文件大小
        if len(content) > settings.max_upload_size_mb * 1024 * 1024:
            results.append({
                "filename": file.filename,
                "status": "error",
                "message": f"文件超过 {settings.max_upload_size_mb}MB 限制",
            })
            continue

        with open(file_path, "wb") as f:
            f.write(content)

        # 创建文档记录
        doc = Document(
            filename=file.filename,
            file_type=ext,
            file_size=len(content),
            file_path=file_path,
            status="processing",
            uploaded_by=current_user.id,
        )
        db.add(doc)
        await db.commit()
        await db.refresh(doc)

        # 触发后台处理
        if background_tasks:
            background_tasks.add_task(_process_doc_task, doc.id)

        results.append({
            "id": doc.id,
            "filename": file.filename,
            "status": "processing",
            "message": "上传成功，后台处理中...",
        })

    return {"results": results}


@router.delete("/documents/{doc_id}")
async def delete_document(
    doc_id: int,
    current_user: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """删除文档（同时删除向量库中的数据）"""
    result = await db.execute(select(Document).where(Document.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="文档不存在")

    # 删除向量库
    await delete_by_doc_id(doc_id)

    # 删除文件
    if os.path.exists(doc.file_path):
        os.remove(doc.file_path)

    await db.delete(doc)
    await db.commit()
    return {"message": "文档已删除"}


@router.get("/documents/{doc_id}", response_model=DocumentDetail)
async def get_document(
    doc_id: int,
    current_user: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """获取文档详情"""
    result = await db.execute(select(Document).where(Document.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="文档不存在")
    return doc


@router.get("/stats", response_model=KBStats)
async def get_kb_stats(
    current_user: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """知识库统计"""
    total_docs = (await db.execute(select(func.count()).select_from(Document))).scalar()
    ready = (await db.execute(
        select(func.count()).select_from(Document).where(Document.status == "ready")
    )).scalar()
    processing = (await db.execute(
        select(func.count()).select_from(Document).where(Document.status == "processing")
    )).scalar()
    failed = (await db.execute(
        select(func.count()).select_from(Document).where(Document.status == "failed")
    )).scalar()
    total_chunks = (await db.execute(
        select(func.coalesce(func.sum(Document.chunk_count), 0)).select_from(Document)
    )).scalar()
    total_size = (await db.execute(
        select(func.coalesce(func.sum(Document.file_size), 0)).select_from(Document)
    )).scalar()

    return KBStats(
        total_documents=total_docs,
        total_chunks=total_chunks,
        ready_count=ready,
        processing_count=processing,
        failed_count=failed,
        total_size=total_size,
    )


@router.post("/reindex")
async def reindex_all(
    background_tasks: BackgroundTasks = None,
    current_user: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """全部重新索引"""
    # 清空所有向量
    await clear_all()

    # 重置所有文档
    result = await db.execute(select(Document))
    docs = result.scalars().all()
    for doc in docs:
        doc.status = "processing"
        doc.chunk_count = 0
    await db.commit()

    # 触发后台处理
    for doc in docs:
        if background_tasks:
            background_tasks.add_task(_process_doc_task, doc.id)

    return {"message": f"已重置 {len(docs)} 个文档，后台重新处理中..."}
