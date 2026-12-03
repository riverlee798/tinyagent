# TinyAgent 课程索引

动手做课：先在脑子里把机制搭起来，再去看 `core/` 里的成品实现。

| 课号 | 目录 | 一句话 |
|------|------|--------|
| 00 | [快速上手](./00-quickstart/) | **从这里开始：** 5 分钟横幅 + 迷你 Agent，零安装。 |
| 01 | [什么是 Agent](./01-what-is-an-agent/) | 最小循环：提示 → 模型 → 解析 → 执行 → 回答。 |
| 02 | [工具调用](./02-tool-calling/) | 与 `TinyAgent` 一致的 XML + JSON 协议。 |
| 03 | [ReAct 循环](./03-react-loop/) | 在 `<thought>` 里推理，用工具行动，观察结果，重复。 |
| 04 | [记忆](./04-memory/) | 短期对话历史与长期摘要。 |
| 05 | [反思](./05-reflection/) | 起草 → 批评 → 修订，三顶帽子，一条质量标准。 |
| 06 | [多 Agent](./06-multi-agent/) | 协调者派活，专家执行，协调者汇总。 |
| 07 | [编程 Agent](./07-coding-agent/) | 沙箱内的读写工具，安全地改文件。 |
| 08 | [浏览器 Agent](./08-browser-agent/) | 导航 / 点击 / 抽取工具（本课用 Mock；可接 Playwright）。 |
| 09 | [计算机操控](./09-computer-use/) | 视觉描述屏幕，动作改变状态，形成闭环。 |
| 10 | [评测与护栏](./10-eval-and-guardrails/) | 用任务集给 Agent 打分，并加上步数与输出约束。 |
| 11 | [MCP 工具](./11-mcp-tools/) | MCP 式 `list_tools` + `call_tool`，桥接到同一套 `<tool_call>` 协议。 |
| 12 | [流式输出](./12-streaming/) | 模拟 token 分块；标签闭合后再解析；换 UI 不换循环。 |
| 13 | [评测脚手架](./13-eval-harness/) | 数据集同时打分工具与答案；回归失败非零退出。 |

## 运行方式

```bash
cd lessons/00-quickstart
node scratch.mjs
```

无需 API Key。每个 `scratch.mjs` 都用确定性 Mock 代替真实大模型。

## 学完 Scratch 之后

搞懂某课后，到 [`core/src`](../core/src/) 对照：

- `agent.ts` — 正式循环与解析
- `tools.ts` — `ToolRegistry` 与内置工具
- `memory.ts` — `MessageMemory`、`SummaryMemory`
- `patterns/react.ts`、`reflect.ts`、`multi.ts`
- `llm.ts` — `DemoProvider`、`OpenAICompatibleProvider`