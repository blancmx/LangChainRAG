"""RAG 核心引擎 - 结合 LangChain LCEL"""
import json
from typing import AsyncGenerator, Dict, Any, List
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from app.services.llm import get_llm
from app.services.rag.retrieval import retrieve_documents
from app.services.rag.citation_chain import (
    format_context, build_system_prompt, build_user_prompt, parse_sources,
)

# 缓存 prompt 模板（全局复用）
_prompt_template = ChatPromptTemplate.from_messages([
    ("system", build_system_prompt()),
    ("human", "{input}"),
])


async def rag_query(query: str) -> Dict[str, Any]:
    """RAG 查询（非流式，返回完整结果）"""
    # 1. 检索
    retrieved = await retrieve_documents(query)
    context = format_context(retrieved)

    # 2. 构建 prompt
    user_prompt = build_user_prompt(query, context)
    llm = get_llm()

    # 3. 生成回答
    chain = _prompt_template | llm | StrOutputParser()
    answer = await chain.ainvoke({"input": user_prompt})

    # 4. 提取来源
    sources = parse_sources(retrieved)

    return {
        "answer": answer,
        "sources": sources,
    }


async def rag_query_stream(query: str) -> AsyncGenerator[str, None]:
    """RAG 查询（流式输出，SSE 格式）"""
    # 1. 检索
    retrieved = await retrieve_documents(query)
    context = format_context(retrieved)

    # 2. 先推送 sources 事件
    sources = parse_sources(retrieved)
    yield f"data: {json.dumps({'type': 'sources', 'sources': sources}, ensure_ascii=False)}\n\n"

    # 3. 构建 prompt 并流式生成
    user_prompt = build_user_prompt(query, context)
    llm = get_llm()

    chain = _prompt_template | llm | StrOutputParser()

    # 4. 流式推送 token
    full_answer = ""
    async for chunk in chain.astream({"input": user_prompt}):
        if chunk:
            full_answer += chunk
            yield f"data: {json.dumps({'type': 'token', 'content': chunk}, ensure_ascii=False)}\n\n"

    # 5. 推送完成事件
    yield f"data: {json.dumps({'type': 'done', 'full_content': full_answer}, ensure_ascii=False)}\n\n"
