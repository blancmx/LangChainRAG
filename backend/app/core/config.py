"""应用配置"""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # LLM
    llm_provider: str = "openai"  # openai | ollama
    openai_api_key: Optional[str] = "sk-your-api-key-here"
    openai_api_base: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4o-mini"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen2:7b"

    # Embedding
    embedding_provider: str = "openai"  # openai | local
    embedding_model: str = "text-embedding-ada-002"

    # Database
    database_url: str = "sqlite+aiosqlite:///./app.db"

    # JWT
    jwt_secret_key: str = "your-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 1440  # 24 hours

    # Milvus Lite
    milvus_data_dir: str = "./milvus_data"

    # Server
    host: str = "0.0.0.0"
    port: int = 8000

    # Upload
    upload_dir: str = "./uploads"
    max_upload_size_mb: int = 50
    supported_file_types: list = ["pdf", "docx", "xlsx", "txt", "md"]

    # RAG
    chunk_size: int = 500
    chunk_overlap: int = 50
    top_k: int = 5
    retriever_top_k: int = 3

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
