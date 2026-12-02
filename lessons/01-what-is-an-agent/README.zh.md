# 第 01 课 — 什么是 Agent？

**Agent** 并不神秘，核心就是一个循环：

1. 你给出**目标**（用户消息）。
2. **模型**决定下一步该做什么（带结构化标签的文本）。
3. 你**解析**这段文本，得到工具调用或最终答案。
4. **执行**工具，把结果塞回对话。
5. 重复，直到有答案。

框架只是在上面叠记忆、护栏和更好用的 API，循环本身不变。

## 运行

```bash
node scratch.mjs
```

你会看到两步：先调工具，再输出 `<final_answer>`。

## 协议（预习）

TinyAgent 用 XML 标签包 JSON 工具调用，与 `core/src/agent.ts` 一致：

```
<thought>简短推理</thought>
<tool_call>{"name":"工具名","arguments":{...}}</tool_call>
<final_answer>给用户看的文字</final_answer>
```

`scratch.mjs` 里有一个玩具解析器和 `add` 工具；**Mock 模型**是确定性的，不需要 API Key。

## 心智模型

| 部件 | 作用 |
|------|------|
| Messages | 不断变长的对话（user / assistant / tool） |
| LLM | `messages → string` 的函数 |
| Parser | 抽出 thought、tool_call、final_answer |
| Tools | 模型能调用的具名函数 |

## 下一课

**第 02 课 — 工具调用**：注册多个工具，并写进 system prompt。

**进阶**：阅读 `core/src/agent.ts`，试用 `core/src/llm.ts` 的 `DemoProvider`。