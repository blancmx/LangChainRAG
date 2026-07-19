"""检索器 - 混合检索 + MMR 多样性"""
from typing import List, Dict, Any
from app.core.config import settings
from app.services.vector_store import similarity_search


async def retrieve_documents(query: str, top_k: int = None) -> List[Dict[str, Any]]:
    """检索相关文档块"""
    if top_k is None:
        top_k = settings.top_k

    # 向量相似度检索（后续可以扩展 BM25 混合检索）
    results = await similarity_search(query, top_k=top_k)

    # 格式化为统一输出
    documents = []
    for i, r in enumerate(results):
        documents.append({
            "index": i + 1,
            "doc_id": r["doc_id"],
            "doc_name": r["doc_name"],
            "content": r["content"],
            "score": r["score"],
        })

    return documents
