[English README](./README.md)

# tinyagent

**一个下午就能读完的智能体代码。**

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/core-TypeScript-3178c6.svg)](core/)
[![Python](https://img.shields.io/badge/twin-Python-3776ab.svg)](python/)
[![欢迎 PR](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> **核心约 575 行 TypeScript**（`node scripts/count-lines.mjs`）。一个 ReAct 循环。不搞框架堆砌。

多数 Agent 框架用层层抽象把**真正重要的循环**藏了起来。**tinyagent 就是这条循环**——思考 → 调用工具 → 观察结果 → 给出答案——代码可以逐行读、教、改。

![Playground 轨迹演示](docs/demo.gif)

*演示 GIF 放在 `docs/demo.gif`（录制 [Web playground](#live-playground) 后补上）。*

---

## 为什么做这个项目

| 框架常优化的 | tinyagent 优化的 |
|--------------|------------------|
| 插件、链、检索器 | **一眼能看懂的控制循环** |
| “开箱即用”的黑盒 | **显式 XML 标签 + JSON 工具调用** |
| 不透明的运行时 | **`DemoProvider`：零 API Key 也能跑通演示** |

学 Agent，要先**看见循环**，而不是先装三十个包。

---

## 循环（30 秒看懂）

```text
┌──────────┐    ┌─────────┐    ┌──────────┐    ┌─────────────┐
│  用户    │───►│ Memory  │───►│ LLM      │───►│ 解析标签    │
│  问题    │    │ 历史    │    │ complete │    │ thought/    │
└──────────┘    └─────────┘    └──────────┘    │ tool/answer │
                                                 └──────┬──────┘
                                                        │
                    ┌───────────────────────────────────┘
                    ▼
              ┌─────────────┐         ┌──────────────┐
              │ 工具调用？  │──是───►│ ToolRegistry │
              └──────┬──────┘         │  execute     │
                     │否              └──────┬───────┘
                     ▼                        │
              ┌─────────────┐                 │
              │ final_answer│◄────────────────┘
              │  返回用户   │   （观察结果写回 Memory）
              └─────────────┘
```

`lessons/`、`core/`、`recipes/`、`web/`、`python/` 共用同一套协议。

---

## 快速开始（<30 秒，无需 API Key）

```bash
git clone https://github.com/riverlee798/tinyagent.git
cd tinyagent
npm install
npm run build:core
npm run demo
```

终端里应能看到思考、`calculator` 工具调用和最终答案。

**更快（仅课程，无需构建 core）：**

```bash
cd lessons/00-quickstart
node scratch.mjs
```

---

## 功能一览

| | |
|---|---|
| **可读核心** | `core/src` 约 575 行：`TinyAgent`、工具、记忆、patterns |
| **零 Key 演示** | `DemoProvider` — 离线确定性回复，适合课堂与 CI |
| **接入真模型** | `OpenAICompatibleProvider`（任意 Chat Completions 兼容 API） |
| **13 节双语课** | 00 快速上手 + 01–12；中英 README + `scratch.mjs` — [目录](lessons/INDEX.zh.md) |
| **7 个食谱** | 调研、代码审查、数据分析、客服、家教、出行、会议纪要 — [recipes/](recipes/) |
| **Live playground** | Vite + React 轨迹可视化 — `npm run dev:web` |
| **Python 孪生** | 标准库实现 — [python/](python/) |
| **MIT** | 随便 fork、教学、上线 |

---

## 你会真正去读的那段代码

```js
import { TinyAgent, DemoProvider } from "./core/dist/index.js";

const agent = new TinyAgent(new DemoProvider());

agent.on((event) => {
  if (event.type === "thought") console.log("💭", event.text);
  if (event.type === "tool_call") console.log("🔧", event.name, event.args);
  if (event.type === "answer") console.log("✅", event.text);
});

const answer = await agent.run("12 加 8 等于多少？");
```

先构建：`npm run build:core`。完整示例：[examples/basic.mjs](examples/basic.mjs)。

**上生产：** 把 `DemoProvider` 换成 `OpenAICompatibleProvider`，配置 `OPENAI_API_KEY`（可选 `OPENAI_BASE_URL`、`OPENAI_MODEL`）。

---

## 推荐学习路径

从 [lessons/INDEX.zh.md](lessons/INDEX.zh.md) 开始。每节 `node scratch.mjs` 即可，纯 mock，无需联网。

| # | 主题 | 目录 |
|---|------|------|
| 00 | **快速上手（5 分钟）** | [lessons/00-quickstart](lessons/00-quickstart/) |
| 01 | 什么是 Agent | [lessons/01-what-is-an-agent](lessons/01-what-is-an-agent/) |
| 02 | 工具调用 | [lessons/02-tool-calling](lessons/02-tool-calling/) |
| 03 | ReAct 循环 | [lessons/03-react-loop](lessons/03-react-loop/) |
| 04 | 记忆 | [lessons/04-memory](lessons/04-memory/) |
| 05 | 反思 | [lessons/05-reflection](lessons/05-reflection/) |
| 06 | 多智能体 | [lessons/06-multi-agent](lessons/06-multi-agent/) |
| 07 | 编程 Agent | [lessons/07-coding-agent](lessons/07-coding-agent/) |
| 08 | 浏览器 Agent | [lessons/08-browser-agent](lessons/08-browser-agent/) |
| 09 | 计算机使用 | [lessons/09-computer-use](lessons/09-computer-use/) |
| 10 | 评测与护栏 | [lessons/10-eval-and-guardrails](lessons/10-eval-and-guardrails/) |
| 11 | MCP 式工具 | [lessons/11-mcp-tools](lessons/11-mcp-tools/) |
| 12 | 流式输出 | [lessons/12-streaming](lessons/12-streaming/) |

某节搞懂后，对照 `core/src/` 里的正式实现 — 见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

---

## Recipes（领域示例）

同一循环上的七个领域 Agent（脚本化 LLM，无 Key）：

```bash
npm run build:core
node recipes/research-assistant.mjs
```

| 食谱 | 命令 |
|------|------|
| 调研助手 | `node recipes/research-assistant.mjs` |
| 代码审查 | `node recipes/code-reviewer.mjs` |
| 数据分析 | `node recipes/data-analyst.mjs` |
| 客服 | `node recipes/customer-support.mjs` |
| 家教 | `node recipes/personal-tutor.mjs` |
| 出行规划 | `node recipes/travel-planner.mjs` |
| 会议纪要 | `node recipes/meeting-notes.mjs` |

说明：[recipes/README.md](recipes/README.md)。

---

## Live playground

**在线：** [https://riverlee798.github.io/tinyagent/](https://riverlee798.github.io/tinyagent/) — 免安装。

实时看 ReAct 事件流：

```bash
npm install
npm run build:core
npm run dev:web
```

打开 Vite 打印的本地地址。UI 与 CLI demo 共用同一套 `AgentEvent`。

---

## tinyagent vs “直接用框架”

| | LangChain 等重型框架 | **tinyagent** |
|---|----------------------|---------------|
| 找到循环要读多少行 | 成千上万 + 间接层 | **`core/src` 约 575 行** |
| 离线 / 课堂演示 | 常要 Key 或自写 mock | **内置 `DemoProvider`** |
| 协议 | 厂商消息形态各异 | **`<thought>` / `<tool_call>` / `<final_answer>`** |
| 更适合 | 大规模生态集成 | **学习、教学、fork 出自己的 Agent** |

要生态用框架；要搞懂机器用 tinyagent。

---

## 仓库结构

```text
core/          TypeScript ReAct 循环 + Provider + patterns
lessons/       00–12 双语课程 + scratch.mjs
recipes/       7 个示例 Agent
web/           React playground + 轨迹可视化
python/        Python 标准库版
examples/      basic.mjs — 最短路径
docs/          架构说明、演示 GIF 占位
```

---

## 参与贡献

欢迎 PR：课程、core 修复、翻译、playground。请先读 [CONTRIBUTING.md](CONTRIBUTING.md)。

- `scratch.mjs` 建议 **80 行内**，不 import `core`，**禁止 API Key**
- 改课程时同步维护 `README.md` 与 `README.zh.md`

---

## 觉得有用？

如果 tinyagent 帮你少花了一个下午翻抽象层，欢迎 **[Star riverlee798/tinyagent](https://github.com/riverlee798/tinyagent)**，让更多人找到这条循环。

---

**协议：** [MIT](LICENSE) · **作者：** [@riverlee798](https://github.com/riverlee798)
