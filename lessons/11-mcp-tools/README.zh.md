# 第 11 课 — MCP 式工具（概念）

[MCP](https://modelcontextprotocol.io/)（Model Context Protocol）是许多编辑器向模型暴露**可发现工具**的方式：宿主实现 `list_tools` 与 `call_tool`；**Agent 循环不变**，变的只是传输层。

| 概念 | MCP 宿主 | tinyagent 循环 |
|------|----------|----------------|
| 发现 | `list_tools()` → 名称 + JSON Schema | 同样信息可写入 system prompt |
| 执行 | `call_tool(name, args)` → 结构化结果 | 对应 `ToolRegistry.execute` |
| Agent 协议 | 仍用你的 `<tool_call>` JSON | 桥接工具如 `mcp_call` |

`scratch.mjs` 模拟小目录（`weather_lookup`、`echo`）——无子进程、无 stdio、无 API Key。

## 运行

```bash
node scratch.mjs
```

## 下一课

**第 12 课 — 流式输出**（按 token 灌入同一循环）。