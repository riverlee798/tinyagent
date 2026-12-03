# TinyAgent Lesson Index

Hands-on curriculum: build the mental model first, then graduate to `core/`.

| # | Folder | One-line summary |
|---|--------|------------------|
| 00 | [quickstart](./00-quickstart/) | **Start here:** 5-minute banner + mini agent — zero install. |
| 01 | [what-is-an-agent](./01-what-is-an-agent/) | The smallest loop: prompt → model → parse → act → answer. |
| 02 | [tool-calling](./02-tool-calling/) | Teach the same XML + JSON protocol `TinyAgent` expects. |
| 03 | [react-loop](./03-react-loop/) | ReAct: reason in `<thought>`, act with tools, observe, repeat. |
| 04 | [memory](./04-memory/) | Short-term message history vs long-term summaries. |
| 05 | [reflection](./05-reflection/) | Draft → critique → revise — three hats, one quality bar. |
| 06 | [multi-agent](./06-multi-agent/) | Coordinator delegates; a specialist executes; coordinator synthesizes. |
| 07 | [coding-agent](./07-coding-agent/) | Sandboxed read/write tools — safe file mutations for code agents. |
| 08 | [browser-agent](./08-browser-agent/) | Navigate / click / extract as tools (mocked here; Playwright-ready). |
| 09 | [computer-use](./09-computer-use/) | Vision describes the screen; actions change state — closed loop. |
| 10 | [eval-and-guardrails](./10-eval-and-guardrails/) | Score agents on a task dataset; add step limits and output checks. |
| 11 | [mcp-tools](./11-mcp-tools/) | MCP-style `list_tools` + `call_tool` bridged into the same `<tool_call>` protocol. |
| 12 | [streaming](./12-streaming/) | Mock token chunks; parse when tags close; UI without changing the loop. |
| 13 | [eval-harness](./13-eval-harness/) | Dataset rows score tools + answers; exit non-zero on regressions. |

## How to run

```bash
cd lessons/00-quickstart
node scratch.mjs
```

No API keys. Every `scratch.mjs` uses a deterministic mock instead of a live LLM.

## After the scratches

When a lesson clicks, open the matching module in [`core/src`](../core/src/):

- `agent.ts` — production loop + parsing
- `tools.ts` — `ToolRegistry` + builtins
- `memory.ts` — `MessageMemory`, `SummaryMemory`
- `patterns/react.ts`, `reflect.ts`, `multi.ts`
- `llm.ts` — `DemoProvider`, `OpenAICompatibleProvider`