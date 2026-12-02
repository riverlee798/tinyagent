# 第 00 课 — 快速上手（5 分钟）

**目标：** 在只安装 Node 的前提下，完整看一遍 Agent 循环 —— 标签、工具调用、观察结果、最终回答。

## 运行（30 秒）

```bash
cd lessons/00-quickstart
node scratch.mjs
```

你会看到：

1. **tinyagent** ASCII 横幅
2. 一行 **thought**（思考）
3. **calculator** 工具调用及其观察结果
4. **final_answer**（最终回答）

无需 API Key，无需 `npm install`。协议与 `core/src/agent.ts` 一致。

## 刚才发生了什么

| 标签 | 含义 |
|------|------|
| `<thought>` | 模型内部推理（轨迹里可见） |
| `<tool_call>` | JSON：`{ "name", "arguments" }` |
| 工具观察结果 | 作为 `tool` 角色消息写回记忆 |
| `<final_answer>` | 给用户的结果；循环结束 |

## 接下来 4 分钟

1. **读代码** —— 打开 `scratch.mjs`（不到 80 行：解析器 + Mock 大模型 + 一个工具）。
2. **第 01 课** —— 同一循环，讲解更细：[../01-what-is-an-agent/](../01-what-is-an-agent/)。
3. **正式实现** —— 在仓库根目录 `npm run build:core` 后：

   ```bash
   node examples/basic.mjs
   ```

4. **浏览器轨迹** —— [在线 Playground](https://riverlee798.github.io/tinyagent/) 或 `npm run dev:web`。

## 速查表

标签、工具与 Provider 一页纸：[../../CHEATSHEET.md](../../CHEATSHEET.md)。

若这份 5 分钟导读对你有用，欢迎 [给仓库点 Star](https://github.com/riverlee798/tinyagent)。