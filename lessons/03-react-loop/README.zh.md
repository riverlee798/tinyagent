# 第 03 课 — ReAct 循环

**ReAct** = 推理（Reason）+ 行动（Act）：

1. `<thought>` 里想清计划
2. `<tool_call>` 调用工具
3. 把工具输出当作 **Observation** 写回对话
4. 直到 `<final_answer>`

与 `core/src/agent.ts` 的 `TinyAgent.run()` 一致。

## 运行

```bash
node scratch.mjs
```

## 护栏

`maxSteps` 限制最大步数，防止死循环烧 token。

## 下一课

**第 04 课 — 记忆**。对照 `core/src/patterns/react.ts` 的 `createReActAgent()`。
