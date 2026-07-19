"""Embedding 模型封装 - 支持 Dashscope (Qwen) API"""
from typing import List
from langchain_core.embeddings import Embeddings
from app.core.config import settings


class DashscopeEmbeddings(Embeddings):
    """通义千问 Dashscope Embedding 封装"""
    def __init__(self):
        import requests
        self.api_key = settings.openai_api_key
        self.base_url = settings.openai_api_base.rstrip("/")
        self.model = settings.embedding_model

    def _embed(self, texts: List[str]) -> List[List[float]]:
        import requests
        url = f"{self.base_url}/embeddings"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        data = {
            "model": self.model,
            "input": texts if len(texts) > 1 else texts[0],
        }
        resp = requests.post(url, headers=headers, json=data, timeout=30)
        if resp.status_code != 200:
            raise Exception(f"Embedding API error: {resp.status_code} {resp.text}")
        result = resp.json()
        emb_data = result.get("data", [])
        if isinstance(emb_data, dict):
            emb_data = [emb_data]
        return [item["embedding"] for item in emb_data]

    def embed_query(self, text: str) -> List[float]:
        return self._embed([text])[0]

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        if not texts:
            return []
        return self._embed(texts)


def get_embeddings() -> Embeddings:
    """根据配置获取 Embedding 模型"""
    provider = settings.embedding_provider
    if provider == "local":
        return _get_local_embeddings()
    elif provider == "dashscope":
        return DashscopeEmbeddings()
    elif provider == "openai":
        return _get_openai_embeddings()
    # Auto-detect: if using Dashscope base URL
    if "dashscope" in settings.openai_api_base:
        return DashscopeEmbeddings()
    return _get_openai_embeddings()


def _get_local_embeddings() -> Embeddings:
    """使用本地 HuggingFace 模型"""
    try:
        from langchain_community.embeddings import HuggingFaceEmbeddings
        return HuggingFaceEmbeddings(
            model_name=settings.embedding_model,
            encode_kwargs={"normalize_embeddings": True},
            model_kwargs={"trust_remote_code": True},
        )
    except ImportError:
        print("[WARN] 回退到 OpenAI Embeddings")
        return _get_openai_embeddings()


def _get_openai_embeddings():
    """获取 OpenAI 兼容的 Embedding 模型"""
    from langchain_openai import OpenAIEmbeddings
    return OpenAIEmbeddings(
        model=settings.embedding_model,
        openai_api_key=settings.openai_api_key,
        openai_api_base=settings.openai_api_base,
    )


def get_embedding_dimension() -> int:
    """获取当前 embedding 的向量维度"""
    model = settings.embedding_model.lower()
    if settings.embedding_provider == "local" or "bge" in model:
        if "small" in model:
            return 512
        return 768 if "base" in model else 1024
    if "ada-002" in model or "3-small" in model:
        return 1536
    if "3-large" in model:
        return 3072
    if "qwen" in model:
        return 1024
    return 1536
