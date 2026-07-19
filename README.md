# LangChain RAG 企业级知识库问答系统

基于 **LangChain** 框架开发的 RAG 企业级知识库问答系统，面向电商平台商品信息问答场景。

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端框架 | FastAPI (Python 3.10+) |
| RAG 框架 | LangChain |
| LLM | OpenAI 兼容 API / Ollama（可配置切换） |
| 向量数据库 | Milvus Lite（内嵌，零配置） |
| 关系数据库 | SQLite（文件级，无需安装） |
| 前端 | React 18 + TypeScript + Ant Design 5 |
| 认证 | JWT + OAuth2 |

## 功能特性

- ✅ **知识库问答** — 上传文档后，基于知识库内容进行问答
- ✅ **引用溯源** — 回答自动标注知识库来源，点击可查看原文片段
- ✅ **多用户支持** — 独立账号，独立的会话管理
- ✅ **会话历史** — 跨登录会话记录持久化
- ✅ **知识库管理** — 管理员上传 / 删除 / 管理知识库文档
- ✅ **流式输出** — SSE 逐 token 实时显示回答
- ✅ **Markdown 渲染** — 支持表格、列表、代码块等格式
- ✅ **用户反馈** — 点赞 / 踩，帮助改进回答
- ✅ **对话搜索** — 快速搜索历史对话

## 快速开始

### 1. 环境要求

- Python 3.10+
- Node.js 18+
- 一个 OpenAI 兼容的 API Key（可使用 OpenAI / 通义千问 / DeepSeek 等）

### 2. 配置

```bash
# 复制配置文件
cp backend/.env.example backend/.env
```

编辑 `backend/.env`，填入你的 API Key 和地址：

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-your-api-key
OPENAI_API_BASE=https://dashscope.aliyuncs.com/compatible-mode/v1  # 通义千问示例
OPENAI_MODEL=qwen3.7-plus

EMBEDDING_PROVIDER=auto
EMBEDDING_MODEL=qwen3.7-text-embedding
```

### 3. 启动后端

```bash
cd backend
pip install -r requirements.txt
python -m app.main
```

后端在 http://localhost:8000 启动，自动创建管理员账号 `admin / 123456`。

### 4. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端在 http://localhost:5173 启动，Vite 自动代理 `/api` 请求到后端。

### 5. 使用

1. 浏览器打开 http://localhost:5173
2. 使用 `admin / 123456` 登录
3. 点击右上角用户头像 → **知识库管理**
4. 上传商品文档（支持 PDF / Word / Excel / TXT / Markdown）
5. 返回问答页面，开始提问！

## API 文档

后端启动后，访问 http://localhost:8000/docs 查看 Swagger 文档。

### 核心 API

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 登录获取 Token |
| POST | /api/auth/change-password | 修改密码 |
| GET | /api/conversations | 获取会话列表 |
| POST | /api/conversations | 创建会话 |
| POST | /api/conversations/{id}/messages | 发送消息（SSE 流式） |
| GET | /api/kb/documents | 文档列表（管理员） |
| POST | /api/kb/upload | 上传文档（管理员） |
| GET | /api/kb/stats | 知识库统计（管理员） |

## 项目结构

```
LangChainRAG/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI 入口
│   │   ├── core/                # 配置、安全、依赖
│   │   ├── api/                 # API 路由
│   │   ├── models/              # SQLAlchemy 模型
│   │   ├── schemas/             # Pydantic 请求/响应
│   │   ├── services/            # 业务逻辑
│   │   │   ├── rag/             # RAG 引擎
│   │   │   ├── llm.py           # LLM 抽象层
│   │   │   ├── embedding.py     # Embedding 封装
│   │   │   └── vector_store.py  # Milvus Lite 封装
│   │   └── db/                  # 数据库会话
│   ├── uploads/                 # 上传文档目录
│   └── .env                     # 配置文件
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # 路由配置
│   │   ├── pages/               # 页面组件
│   │   ├── components/          # 通用组件
│   │   ├── hooks/               # 自定义 Hooks
│   │   ├── api/                 # API 客户端
│   │   └── store/               # 状态管理
│   └── vite.config.ts           # Vite 配置（含代理）
└── README.md
```

## 性能优化

- **SSE 流式输出** — 用户边看边等，首 token 延迟 < 1s
- **混合检索** — 向量语义检索 + 关键词检索加权融合
- **MMR 多样化** — 避免返回相似度过高的结果
- **分块优化** — 递归字符分割，保留重叠窗口
- **数据库索引** — 关键字段索引加速查询
- **分页查询** — 所有列表接口流式分页
- **Milvus Lite** — 内嵌向量库，无需独立部署
