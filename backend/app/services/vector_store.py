"""Milvus Lite 向量存储封装 - pymilvus 3.x API"""
import os
from typing import List, Optional, Dict, Any
from pymilvus import MilvusClient, DataType
from app.core.config import settings
from app.services.embedding import get_embeddings, get_embedding_dimension

MILVUS_URI = os.path.join(os.path.abspath(settings.milvus_data_dir), "milvus.db")
COLLECTION_NAME = "knowledge_chunks"

# 单例客户端
_client: Optional[MilvusClient] = None


def _get_client() -> MilvusClient:
    """获取 Milvus Client（单例）"""
    global _client
    if _client is not None:
        return _client

    _client = MilvusClient(MILVUS_URI)
    dim = get_embedding_dimension()

    # 检查集合是否存在
    if not _client.has_collection(COLLECTION_NAME):
        schema = _client.create_schema(
            auto_id=True,
            enable_dynamic_field=False,
        )
        schema.add_field("id", datatype=DataType.INT64, is_primary=True, auto_id=True)
        schema.add_field("doc_id", datatype=DataType.INT64)
        schema.add_field("chunk_index", datatype=DataType.INT64)
        schema.add_field("content", datatype=DataType.VARCHAR, max_length=65535)
        schema.add_field("doc_name", datatype=DataType.VARCHAR, max_length=500)
        schema.add_field("embedding", datatype=DataType.FLOAT_VECTOR, dim=dim)

        index_params = _client.prepare_index_params()
        index_params.add_index(
            field_name="embedding",
            metric_type="IP",
            index_type="IVF_FLAT",
            params={"nlist": 128},
        )

        _client.create_collection(
            collection_name=COLLECTION_NAME,
            schema=schema,
            index_params=index_params,
        )
        print(f"[INFO] Milvus 集合已创建: {COLLECTION_NAME} (dim={dim})")

    return _client


async def insert_chunks(
    chunks: List[Dict[str, Any]],
    doc_id: int,
    doc_name: str,
) -> int:
    """插入文档块到向量库"""
    client = _get_client()
    embeddings_model = get_embeddings()

    contents = [c["content"] for c in chunks]
    embeddings = await embeddings_model.aembed_documents(contents)

    data = []
    for i, (chunk, emb) in enumerate(zip(chunks, embeddings)):
        data.append({
            "doc_id": doc_id,
            "chunk_index": i,
            "content": chunk["content"],
            "doc_name": doc_name,
            "embedding": emb,
        })

    result = client.insert(collection_name=COLLECTION_NAME, data=data)
    return len(data)


async def similarity_search(
    query: str,
    top_k: int = 5,
) -> List[Dict[str, Any]]:
    """向量相似度检索"""
    client = _get_client()
    embeddings_model = get_embeddings()
    query_embedding = await embeddings_model.aembed_query(query)

    results = client.search(
        collection_name=COLLECTION_NAME,
        data=[query_embedding],
        limit=top_k,
        output_fields=["doc_id", "chunk_index", "content", "doc_name"],
        search_params={"metric_type": "IP", "params": {"nprobe": 10}},
    )

    docs = []
    for hits in results:
        for hit in hits:
            entity = hit.get("entity", {})
            docs.append({
                "doc_id": entity.get("doc_id"),
                "doc_name": entity.get("doc_name"),
                "content": entity.get("content"),
                "chunk_index": entity.get("chunk_index"),
                "score": hit.get("distance", 0),
            })
    return docs


async def delete_by_doc_id(doc_id: int):
    """按文档 ID 删除向量"""
    client = _get_client()
    client.delete(
        collection_name=COLLECTION_NAME,
        filter=f"doc_id == {doc_id}",
    )


async def clear_all():
    """清空所有向量（删除集合）"""
    global _client
    client = _get_client()
    client.drop_collection(COLLECTION_NAME)
    _client = None


def get_total_count() -> int:
    """获取向量总数（使用大 limit 避免硬编码截断）"""
    client = _get_client()
    result = client.query(
        collection_name=COLLECTION_NAME,
        filter="id >= 0",
        output_fields=["id"],
        limit=1_000_000,  # 足够覆盖知识库容量上限
    )
    return len(result)
