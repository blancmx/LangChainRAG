# LangChain RAG 企业知识库问答系统 — 工作区指南

## 项目简介

基于 LangChain 框架的 RAG 企业级知识库问答系统，面向电商平台商品信息问答场景。
后端 FastAPI + 前端 React (TypeScript + Ant Design 5)。

## 开发启动

```bash
# 终端 1：启动后端
cd backend && python -m app.main     # http://localhost:8000

# 终端 2：启动前端
cd frontend && npm run dev           # http://localhost:5173
```

## 项目结构

```
backend/          — FastAPI 后端 (Python 3.10+)
  app/
    api/          — API 路由层
    models/       — SQLAlchemy ORM 模型
    schemas/      — Pydantic 请求/响应体
    services/     — 业务逻辑层 (RAG 引擎、LLM 封装、向量存储)
    core/         — 配置、安全、异常处理
    db/           — 数据库会话、迁移、初始化
frontend/         — React 前端 (Vite + TypeScript)
  src/
    api/          — Axios API 调用
    components/   — UI 组件
    pages/        — 页面
    store/        — Zustand 状态管理
    types/        — TypeScript 类型定义
    utils/        — 工具函数
```

## 可用 Skills

| 技能 | 触发 | 用途 |
|------|------|------|
| `unit-test` | `/test` `/ut` | 自动生成并执行单元测试，输出测试报告 |
| `quality-check` | `/quality-check` `/qc` | 代码质量审查 + 注释合规检查，输出结构化报告 |

## 可用 Subagents

| Agent | 用途 |
|-------|------|
| `tester` | 代码测试与质量验证，可自动调用 unit-test 和 quality-check 技能 |

## 测试相关

当用户要求测试代码时（如"帮我测试代码"、"run tests"、"跑测试"、"生成测试"），请使用 `Agent` 工具调用 **tester** subagent：

```
Agent({
  subagent_type: "tester",
  prompt: "用户的具体测试需求..."
})
```

tester 会自动调用 `unit-test` 技能完成：项目检测 → 代码分析 → 测试生成 → 测试执行 → 报告输出。

## 质量审查相关

当用户要求审查代码质量时（如"检查代码质量"、"代码审查"、"质量检查"、"检查注释"、"代码优化建议"），请使用 `Agent` 工具调用 **tester** subagent：

```
Agent({
  subagent_type: "tester",
  prompt: "请审查 xxx 的代码质量和注释合规..."
})
```

tester 会自动调用 `quality-check` 技能完成：代码质量分析 → 注释合规检查 → 结构化报告输出。
