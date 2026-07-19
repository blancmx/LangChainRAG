"""文档加载和文本分割"""
import os
from typing import List, Dict, Any
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.core.config import settings


def load_document(file_path: str, file_type: str) -> str:
    """加载文档内容为文本"""
    ext = file_type.lower()

    if ext == "txt" or ext == "md":
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

    elif ext == "pdf":
        from pypdf import PdfReader
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text

    elif ext == "docx":
        from docx import Document as DocxDocument
        doc = DocxDocument(file_path)
        text = "\n".join([p.text for p in doc.paragraphs])
        return text

    elif ext == "xlsx":
        import openpyxl
        wb = openpyxl.load_workbook(file_path, read_only=True, data_only=True)
        text = ""
        for sheet in wb.worksheets:
            text += f"\n--- {sheet.title} ---\n"
            for row in sheet.iter_rows(values_only=True):
                row_text = " | ".join([str(cell) for cell in row if cell is not None])
                if row_text.strip():
                    text += row_text + "\n"
        return text

    else:
        raise ValueError(f"不支持的文件类型: {file_type}")


def split_text(text: str, filename: str = "") -> List[Dict[str, Any]]:
    """将文本分割成块"""
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        length_function=len,
        separators=["\n\n", "\n", "。", ".", " ", ""],
    )

    chunks = text_splitter.split_text(text)
    return [
        {
            "content": chunk,
            "metadata": {
                "doc_name": filename,
                "chunk_index": i,
                "total_chunks": len(chunks),
            },
        }
        for i, chunk in enumerate(chunks)
    ]


async def process_document(file_path: str, file_type: str, filename: str) -> List[Dict[str, Any]]:
    """完整处理文档：加载 → 分割"""
    text = load_document(file_path, file_type)
    if not text.strip():
        raise ValueError("文档内容为空")

    chunks = split_text(text, filename)
    return chunks
