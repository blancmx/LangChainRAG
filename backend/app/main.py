"""FastAPI 应用主入口"""
import os
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import AppException, app_exception_handler
from app.db.session import init_db
from app.db.init_db import create_admin_user
from app.utils.helpers import ensure_dir

# Import routers
from app.api import auth, user, chat, kb


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    await init_db()
    await create_admin_user()
    ensure_dir(settings.upload_dir)
    ensure_dir(settings.milvus_data_dir)
    print(f"[OK] 服务启动: http://localhost:{settings.port}")
    print(f"[INFO] 上传目录: {settings.upload_dir}")
    print(f"[INFO] LLM 提供者: {settings.llm_provider}")
    yield
    print("[INFO] 服务关闭")


app = FastAPI(
    title="LangChain RAG 企业知识库问答系统",
    description="基于 LangChain 框架的 RAG 知识库问答系统，支持多用户、多会话、知识库管理",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(AppException, app_exception_handler)

app.include_router(auth.router)
app.include_router(user.router)
app.include_router(chat.router)
app.include_router(kb.router)


@app.get("/")
async def root():
    return {
        "name": "LangChain RAG 企业知识库问答系统",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=True,
    )
