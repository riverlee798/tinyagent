[中文版 README](./README.zh.md)

# tinyagent

**Agents you can read in one sitting.**

[![GitHub stars](https://img.shields.io/github/stars/riverlee798/tinyagent?style=social)](https://github.com/riverlee798/tinyagent/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/riverlee798/tinyagent?style=social)](https://github.com/riverlee798/tinyagent/forks)
[![CI](https://github.com/riverlee798/tinyagent/actions/workflows/ci.yml/badge.svg)](https://github.com/riverlee798/tinyagent/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/riverlee798/tinyagent?display_name=tag)](https://github.com/riverlee798/tinyagent/releases/tag/v0.1.0)
[![TypeScript](https://img.shields.io/badge/core-TypeScript-3178c6.svg)](core/)
[![Python](https://img.shields.io/badge/twin-Python-3776ab.svg)](python/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> ⭐ **Enjoying the loop?** [Star `riverlee798/tinyagent`](https://github.com/riverlee798/tinyagent) — it helps learners find readable agents. Cheat sheet: [CHEATSHEET.md](CHEATSHEET.md) · [Changelog](CHANGELOG.md).

> **~575 lines of TypeScript** in `core/src` (run `node scripts/count-lines.mjs`). One ReAct loop. No framework cosplay.

Most agent stacks ship a *forest* of abstractions and hide the loop that actually matters. **tinyagent is the loop** — thought → tool → observation → answer — in code you can grep, diff, and teach from.

<p align="center">
  <img src="docs/banner.svg" alt="tinyagent live trace — thought → tool_call → tool_result → final_answer" width="920" />
</p>

<p align="center"><em>Zero API key. Try the <a href="https://riverlee798.github.io/tinyagent/">live playground</a> or <a href="#live-playground">run it locally</a>.</em></p>

---

## Why this exists

Full manifesto: **[docs/WHY.md](docs/WHY.md)** — why readable agents beat framework soup.

| What frameworks optimize for | What tinyagent optimizes for |
|------------------------------|------------------------------|
| Plugins, chains, retrievers | **One readable control loop** |
| “Batteries included” magic | **Explicit tags + JSON tool calls** |
| Opaque runtime | **`DemoProvider` — ship demos with zero API keys** |

You learn agents by **seeing the loop**, not importing thirty packages.

---

## The loop (30 seconds)

```text
┌──────────┐    ┌─────────┐    ┌──────────┐    ┌─────────────┐
│  User    │───►│ Memory  │───►│ LLM      │───►│ Parse tags  │
│  prompt  │    │ history │    │ complete │    │ thought/    │
└──────────┘    └─────────┘    └──────────┘    │ tool/answer │
                                                 └──────┬──────┘
                                                        │
                    ┌───────────────────────────────────┘
                    ▼
              ┌─────────────┐         ┌──────────────┐
              │ tool_call?  │──yes──►│ ToolRegistry │
              └──────┬──────┘         │  execute     │
                     │no              └──────┬───────┘
                     ▼                        │
              ┌─────────────┐                 │
              │final_answer │◄────────────────┘
              │  → user     │   (observation back into memory)
              └─────────────┘
```

Same protocol everywhere: `lessons/`, `core/`, `recipes/`, `web/`, and `python/`.

---

## Quick start (<30s, no API key)

```bash
git clone https://github.com/riverlee798/tinyagent.git
cd tinyagent
npm install
npm run build:core
npm run demo
```

You should see thoughts, a `calculator` tool call, and a final answer in the terminal.

**Fastest (5-minute tour, lessons only, no build):**

```bash
cd lessons/00-quickstart
node scratch.mjs
```

**Single file (curl/copy, zero deps, no build):**

```bash
node one-file/agent.mjs "What is 3 + 4?"
node cli/bin.mjs "请计算 6 乘 7"
```

Same ReAct loop as `core/` — see [one-file/agent.mjs](one-file/agent.mjs) for the full ~120-line source.

---

## Features

| | |
|---|---|
| **Readable core** | `core/src` ~575 lines: `TinyAgent`, tools, memory, patterns (`node scripts/count-lines.mjs`) |
| **Zero-key demos** | `DemoProvider` — deterministic offline LLM for CI and classrooms |
| **Real LLM when ready** | `OpenAICompatibleProvider` (any Chat Completions–compatible API) |
| **14 bilingual lessons** | 00 quickstart + 01–13; EN + 中文 — [index](lessons/INDEX.md) · [cheat sheet](CHEATSHEET.md) |
| **13 recipes** | Research → calendar triage — [recipes/](recipes/) · [FAQ](docs/FAQ.md) · [Roadmap](docs/ROADMAP.md) · [Compare](docs/COMPARE.md) |
| **Live playground** | Vite + React trace rail; share recorded traces via `?replay=` — `npm run dev:web` |
| **Python twin** | Stdlib-only mirror — [python/](python/) |
| **MIT** | Fork it, teach it, ship it |

---

## Code you’ll actually read

```js
import { TinyAgent, DemoProvider } from "./core/dist/index.js";

const agent = new TinyAgent(new DemoProvider());

agent.on((event) => {
  if (event.type === "thought") console.log("💭", event.text);
  if (event.type === "tool_call") console.log("🔧", event.name, event.args);
  if (event.type === "answer") console.log("✅", event.text);
});

const answer = await agent.run("What is 12 plus 8?");
```

Build core first: `npm run build:core`. Full example: [examples/basic.mjs](examples/basic.mjs).

**Go live:** swap `DemoProvider` for `OpenAICompatibleProvider` and set `OPENAI_API_KEY` (optional `OPENAI_BASE_URL`, `OPENAI_MODEL`).

---

## Lesson path (recommended)

Start at [lessons/INDEX.md](lessons/INDEX.md). Each lesson is runnable with `node scratch.mjs` — mocks only, no network.

| # | Topic | Folder |
|---|--------|--------|
| 00 | **Quickstart (5 min)** | [lessons/00-quickstart](lessons/00-quickstart/) |
| 01 | What is an agent? | [lessons/01-what-is-an-agent](lessons/01-what-is-an-agent/) |
| 02 | Tool calling | [lessons/02-tool-calling](lessons/02-tool-calling/) |
| 03 | ReAct loop | [lessons/03-react-loop](lessons/03-react-loop/) |
| 04 | Memory | [lessons/04-memory](lessons/04-memory/) |
| 05 | Reflection | [lessons/05-reflection](lessons/05-reflection/) |
| 06 | Multi-agent | [lessons/06-multi-agent](lessons/06-multi-agent/) |
| 07 | Coding agent | [lessons/07-coding-agent](lessons/07-coding-agent/) |
| 08 | Browser agent | [lessons/08-browser-agent](lessons/08-browser-agent/) |
| 09 | Computer use | [lessons/09-computer-use](lessons/09-computer-use/) |
| 10 | Eval & guardrails | [lessons/10-eval-and-guardrails](lessons/10-eval-and-guardrails/) |
| 11 | MCP-style tools | [lessons/11-mcp-tools](lessons/11-mcp-tools/) |
| 12 | Streaming | [lessons/12-streaming](lessons/12-streaming/) |
| 13 | Eval harness | [lessons/13-eval-harness](lessons/13-eval-harness/) |

When a lesson clicks, open the matching module in `core/src/` — see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Recipes

Domain-shaped agents on top of the same loop (scripted LLM, no keys):

```bash
npm run build:core
node recipes/research-assistant.mjs
```

| Recipe | Command |
|--------|---------|
| Research assistant | `node recipes/research-assistant.mjs` |
| Code reviewer | `node recipes/code-reviewer.mjs` |
| Data analyst | `node recipes/data-analyst.mjs` |
| Customer support | `node recipes/customer-support.mjs` |
| Personal tutor | `node recipes/personal-tutor.mjs` |
| Travel planner | `node recipes/travel-planner.mjs` |
| Meeting notes | `node recipes/meeting-notes.mjs` |
| Git commit message | `node recipes/git-commit-message.mjs` |
| SQL explainer | `node recipes/sql-explainer.mjs` |
| Email triage | `node recipes/email-triage.mjs` |
| PR description | `node recipes/pr-description.mjs` |
| Changelog | `node recipes/changelog.mjs` |
| Calendar triage | `node recipes/calendar-triage.mjs` |

Details: [recipes/README.md](recipes/README.md).

---

## Live playground

**Hosted:** [https://riverlee798.github.io/tinyagent/](https://riverlee798.github.io/tinyagent/) — no install.

Shareable deep links auto-run the demo loop — or embed a **recorded trace** (`?replay=`) so viewers see the same events without re-running:

```text
https://riverlee798.github.io/tinyagent/?preset=add&autorun=1#playground
https://riverlee798.github.io/tinyagent/?preset=agent&autorun=1#playground
https://riverlee798.github.io/tinyagent/?preset=zhMath&autorun=1#playground
```

Use **Copy share link** after a run to mint a `?replay=` permalink.

Watch the ReAct trace as events stream in locally:

```bash
npm install
npm run build:core
npm run dev:web
```

Open the local URL Vite prints. The UI uses the same `AgentEvent` stream as the CLI demo.

---

## tinyagent vs “just use a framework”

| | LangChain / heavy frameworks | **tinyagent** |
|---|------------------------------|---------------|
| Lines to find the loop | Thousands + indirection | **~575 in `core/src`** |
| Offline / classroom demo | Often needs keys or mocks you write | **`DemoProvider` built in** |
| Protocol | Vendor-specific message shapes | **`<thought>` / `<tool_call>` / `<final_answer>`** |
| Best for | Production integrations at scale | **Learning, teaching, forking your own agent** |

Use a framework when you need the ecosystem. Use tinyagent when you need to **see the machine**.

---

## Repo map

```text
core/          TypeScript ReAct loop + providers + patterns
lessons/       00–13 bilingual curriculum + scratch.mjs
recipes/       13 demo agents
skills/        Cursor/agent SKILL.md for teaching the loop
scripts/       count-lines.mjs — LOC report for core/src
web/           React playground + trace visualization
python/        Python twin (stdlib)
examples/      basic.mjs — shortest happy path
one-file/      Single-file copy-paste agent
docs/          architecture, Show HN kit, npm publish notes
```

---

## Built with tinyagent

Projects that fork or embed this loop — **add yours via PR**:

| Project | Link | Notes |
|---------|------|-------|
| *(your project here)* | — | One line on what you shipped |

---

## Contributing

PRs welcome — lessons, core fixes, translations, playground polish. Read [CONTRIBUTING.md](CONTRIBUTING.md).

- Lesson scratches stay **under ~80 lines**, no `core` import, **no API keys**
- Keep EN + `README.zh.md` in sync when you touch lessons

---

---

**License:** [MIT](LICENSE) · **Author:** [@riverlee798](https://github.com/riverlee798)
