# 第 02 课 — 工具调用

模型不会自己执行代码。**工具**是你和模型之间的契约：名字、说明，以及必须放在 `<tool_call>` 里的 JSON 参数。

TinyAgent 的 `ToolRegistry`（`core/src/tools.ts`）做三件事：

1. 按名称**注册**处理函数
2. 写入 system prompt（`describeForPrompt()`）
3. **`run(name, args)`**，返回 `{ ok, output }`

## XML 包 JSON

外层 XML 方便用正则切；内层 JSON 方便 `JSON.parse`：

```xml
<tool_call>{"name":"calculator","arguments":{"expression":"2+2"}}</tool_call>
```

`AgentConfig.toolProtocol` 也支持纯 JSON 兜底，但课程统一用标签，解析逻辑更好讲。

## 运行

```bash
node scratch.mjs
```

演示链式调用：`calculator` → `time_now` → `final_answer`。

## 设计要点

- **一个工具一件事**，组合优于巨型工具
- **输出用字符串**，下一步模型直接读
- **失败要明确**，返回错误信息，让模型下一步补救

## 下一课

**第 03 课 — ReAct 循环**：在步骤之间显式地做推理、行动、观察。

**进阶**：`createDefaultRegistry()` 自带 `calculator`、`time_now`、`http_get`、`think`、`final_answer`。