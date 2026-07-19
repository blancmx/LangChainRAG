"""RAG 核心引擎 - 结合 LangChain LCEL"""
import json
import logging
from typing import AsyncGenerator, Dict, Any, List
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from app.services.llm import get_llm
from app.services.rag.retrieval import retrieve_documents
from app.services.rag.citation_chain import (
    format_context, build_system_prompt, build_general_system_prompt,
    build_user_prompt, build_general_user_prompt, parse_sources,
)

logger = logging.getLogger(__name__)

# 缓存 prompt 模板（全局复用）
_prompt_template = ChatPromptTemplate.from_messages([
    ("system", build_system_prompt()),
    ("human", "{input}"),
])

_general_template = ChatPromptTemplate.from_messages([
    ("system", build_general_system_prompt()),
    ("human", "{input}"),
])


async def _safe_retrieve(query: str) -> List[Dict[str, Any]]:
    """安全检索，失败时返回空列表而非抛出异常"""
    try:
        return await retrieve_documents(query)
    except Exception as e:
        logger.warning(f"知识库检索失败，使用通用对话模式: {e}")
        return []


async def rag_query(query: str) -> Dict[str, Any]:
    """RAG 查询（非流式，返回完整结果）"""
    retrieved = await _safe_retrieve(query)

    if not retrieved:
        chain = _general_template | get_llm() | StrOutputParser()
        answer = await chain.ainvoke({"input": build_general_user_prompt(query)})
        return {"answer": answer, "sources": []}

    context = format_context(retrieved)
    user_prompt = build_user_prompt(query, context)
    llm = get_llm()

    chain = _prompt_template | llm | StrOutputParser()
    answer = await chain.ainvoke({"input": user_prompt})
    sources = parse_sources(retrieved)

    return {"answer": answer, "sources": sources}


async def rag_query_stream(query: str) -> AsyncGenerator[str, None]:
    """RAG 查询（流式输出，SSE 格式）"""
    retrieved = await _safe_retrieve(query)

    if not retrieved:
        yield f"data: {json.dumps({'type': 'sources', 'sources': []}, ensure_ascii=False)}\n\n"
        chain = _general_template | get_llm() | StrOutputParser()
        user_prompt = build_general_user_prompt(query)
    else:
        sources = parse_sources(retrieved)
        yield f"data: {json.dumps({'type': 'sources', 'sources': sources}, ensure_ascii=False)}\n\n"
        context = format_context(retrieved)
        user_prompt = build_user_prompt(query, context)
        chain = _prompt_template | get_llm() | StrOutputParser()

    full_answer = ""
    try:
        async for chunk in chain.astream({"input": user_prompt}):
            if chunk:
                full_answer += chunk
                yield f"data: {json.dumps({'type': 'token', 'content': chunk}, ensure_ascii=False)}\n\n"
    except Exception as e:
        logger.error(f"LLM 流式生成失败: {e}")
        yield f"data: {json.dumps({'type': 'error', 'message': '回答生成失败，请重试'}, ensure_ascii=False)}\n\n"
        return

    yield f"data: {json.dumps({'type': 'done', 'full_content': full_answer}, ensure_ascii=False)}\n\n"
