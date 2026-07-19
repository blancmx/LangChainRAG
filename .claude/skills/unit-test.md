---
name: unit-test
description: 为代码文件自动生成单元测试、执行测试、输出测试报告
triggers:
  - /test
  - /ut
---

# Unit Test Skill

为指定的代码文件或选中的代码片段自动生成单元测试。

## 用法

```
/test [file-path]          # 为指定文件生成测试
/test                      # 为当前工作区选中/打开的文件生成测试
/test --watch              # 生成测试后进入 watch 模式
/test --coverage           # 生成测试并运行覆盖率
/test --framework=vitest   # 强制指定测试框架
```

## 工作流

### Step 1: 检测项目环境
1. 检查项目根目录的 package.json / pyproject.toml / *.csproj / go.mod
2. 识别已有测试框架和版本
3. 如果没有测试框架，推荐并安装最合适的（需用户确认）

### Step 2: 分析目标代码
1. 读取目标文件全部内容
2. 提取：
   - 所有导出函数 / 类 / 方法
   - 参数名称、类型注解
   - 返回值类型
   - 异步标记（async / await）
   - 依赖的外部模块和副作用点
   - 条件分支和错误抛出路径
3. 生成测试用例矩阵

### Step 3: 生成测试文件
1. 遵循项目测试命名约定（`*.test.ts` / `*.spec.ts` / `test_*.py`）
2. 生成覆盖以下类别的测试用例：
   - ✅ 正常输入 → 预期输出
   - ✅ 边界值（空数组、0、负数、极大数据）
   - ✅ 异常输入（null、undefined、类型错误）
   - ✅ 异步行为（resolve / reject / timeout）
   - ✅ 副作用（API 调用、文件读写、数据库）
3. 使用项目已有的 mock 库（jest.mock / vi.mock / unittest.mock）

### Step 4: 执行测试
1. `cd` 到项目根目录
2. 执行框架对应的测试命令
3. 解析输出结果

### Step 5: 生成测试报告
输出格式示例：

```
📊 测试报告
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
文件: src/utils/format.ts
测试文件: src/utils/__tests__/format.test.ts

✅ 结果: 8 passed | 0 failed | 1 skipped
⏱ 执行时间: 1.23s

覆盖率:
  语句: 92% │██████████░░│ 12/13
  分支: 85% │████████░░░░│  6/7
  函数: 100%│████████████│  5/5
  行:   91% │██████████░░│ 11/12

📋 用例清单
  ✅ formatDate() — 标准日期格式
  ✅ formatDate() — 边界日期（1970-01-01）
  ✅ formatDate() — 无效日期抛出错误
  ✅ formatCurrency() — 整数金额
  ✅ formatCurrency() — 小数金额
  ✅ formatCurrency() — 负数金额
  ✅ truncate() — 短文本不截断
  ✅ truncate() — 长文本截断加省略号
  ⏭ truncate() — 空字符串（标记为待讨论）

💡 改进建议
  • formatDate 缺少时区参数测试

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## 支持的项目类型

| 语言 | 框架 | 测试命令 |
|------|------|---------|
| TypeScript / JavaScript | Vitest | `npx vitest run` |
| TypeScript / JavaScript | Jest | `npx jest` |
| TypeScript / JavaScript | Mocha | `npx mocha` |
| Python | pytest | `python -m pytest` |
| Python | unittest | `python -m unittest` |
| C# .NET | xUnit / NUnit | `dotnet test` |
| Go | go test | `go test ./...` |
| Rust | cargo test | `cargo test` |

## 约束
- 不修改原始源代码
- 测试文件遵循项目已有约定（位置、命名、风格）
- 如果测试框架不存在，询问用户是否安装
- 对于大型文件（>500行），只对选中的函数/模块生成测试
- 不覆盖需要真实外部服务（DB/API）的集成测试，生成 mock 代替
