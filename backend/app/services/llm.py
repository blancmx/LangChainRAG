"""LLM 抽象层 - 支持 OpenAI 兼容 API 和 Ollama 切换"""
from typing import Generator, List
from langchain_openai import ChatOpenAI
from langchain_core.language_models.chat_models import BaseChatModel
from app.core.config import settings


def get_llm() -> BaseChatModel:
    """根据配置获取 LLM 实例"""
    if settings.llm_provider == "ollama":
        # Ollama 模式（通过 OpenAI 兼容接口调用）
        return ChatOpenAI(
            model=settings.ollama_model,
            base_url=f"{settings.ollama_base_url}/v1",
            api_key="ollama",  # Ollama 不需要真实 key
            temperature=0.3,
            streaming=True,
        )
    else:
        # OpenAI 兼容模式（支持 OpenAI / 通义千问 / DeepSeek / GLM 等）
        return ChatOpenAI(
            model=settings.openai_model,
            base_url=settings.openai_api_base,
            api_key=settings.openai_api_key,
            temperature=0.3,
            streaming=True,
        )


def get_llm_stream() -> BaseChatModel:
    """获取支持流式输出的 LLM 实例"""
    llm = get_llm()
    llm.streaming = True
    return llm
