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
    """构建系统提示词"""
    return (
        "你是电商平台智能客服助手，请基于提供的知识库内容回答用户关于商品的提问。\n\n"
        "规则：\n"
        "1. 优先引用知识库内容，在回答中引用来源时用 [1]、[2] 等标注\n"
        "2. 如果知识库中没有相关信息，请明确回答「知识库中未找到相关信息」\n"
        "3. 回答应简洁专业，可包含商品规格、价格、库存等信息\n"
        "4. 不确定的信息不要编造\n"
        "5. 回答后空一行，然后列出参考来源"
    )


def build_user_prompt(query: str, context: str) -> str:
    """构建用户提示词"""
    return (
        f"请基于以下知识库内容回答问题：\n\n"
        f"知识库内容：\n{context}\n\n"
        f"用户问题：{query}\n\n"
        f"请给出专业、准确的回答，并标注引用来源。"
    )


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
