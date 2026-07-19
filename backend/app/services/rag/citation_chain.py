"""引用链 - 格式化检索结果为引用上下文"""
from typing import List, Dict, Any


def format_context(documents: List[Dict[str, Any]]) -> str:
    """将检索结果格式化为 LLM 上下文"""
    parts = []
    for doc in documents:
        parts.append(
            f"[{doc['index']}] (来源: {doc['doc_name']}, 相关度: {doc['score']:.2f})\n"
            f"{doc['content']}\n"
        )
    return "\n---\n".join(parts)


def build_system_prompt() -> str:
    """构建系统提示词（知识库模式）"""
    return (
        "你是一个智能AI助手，既能回答通用问题，也能基于知识库回答专业问题。\n\n"
        "规则：\n"
        "1. 如果用户问的是通用问题（你是谁、天气、科技、常识等），直接用你的知识回答，不用参考知识库\n"
        "2. 如果用户问的是商品/产品/业务相关问题，优先使用下方提供的知识库内容回答，并在回答中用 [1]、[2] 等标注引用来源\n"
        "3. 如果知识库中有相关内容但不足以完全回答问题，结合你的知识补充回答\n"
        "4. 回答简洁专业\n"
        "5. 不确定的信息不要编造\n"
        "6. 【重要】回答中绝对不要出现「参考来源」「来源」「相关度」「知识库中未找到」等字眼——来源信息由前端单独展示"
    )


def build_general_system_prompt() -> str:
    """构建通用对话系统提示词（无知识库时使用）"""
    return (
        "你是一个智能AI助手。请直接回答用户的问题，回答要简洁专业。\n"
        "注意：不要提及「知识库」「来源」「参考」等词汇，就像普通聊天一样自然回答。"
    )


def build_user_prompt(query: str, context: str) -> str:
    """构建用户提示词（知识库模式）"""
    return (
        f"请基于以下知识库内容回答问题：\n\n"
        f"知识库内容：\n{context}\n\n"
        f"用户问题：{query}\n\n"
        f"如果用户问题是通用问题（问候、闲聊、知识库无关的内容），请忽略上面的知识库内容，直接回答。"
    )


def build_general_user_prompt(query: str) -> str:
    """构建通用用户提示词（无知识库时使用）"""
    return f"用户问题：{query}\n\n请直接回答。"


def parse_sources(retrieved: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """提取来源信息用于前端展示"""
    return [
        {
            "doc_name": r["doc_name"],
            "content": r["content"][:200],  # 截取前 200 字展示
            "score": round(r["score"], 3),
        }
        for r in retrieved
    ]
