# TinyAgent Architecture

One afternoon of reading. One file to understand the loop.

## Mental model

TinyAgent is not a framework — it is the **ReAct control loop** you would write on a whiteboard: call the model, parse structured tags, run tools, feed observations back, stop on `<final_answer>` or `maxSteps`.

```
User ──► Memory ──► LLMProvider ──► Parser ──┬──► ToolRegistry ──► observe ──┐
                                              └──► final answer ──────────────┘
```

Everything else in the repo teaches or demonstrates that loop.

## Repository layout

| Path | Role |
|------|------|
| `core/src/` | Production loop (~400 lines TypeScript): `agent.ts`, `tools.ts`, `memory.ts`, `llm.ts`, `types.ts`, `patterns/*` |
| `lessons/` | Bilingual curriculum; each folder has `scratch.mjs` (no `core` import) + README pair |
| `recipes/` | Thirteen domain agents on top of built `core/dist` |
| `web/` | Vite + React playground; streams `AgentEvent`s; `?replay=` recorded shares |
| `python/tinyagent/` | Stdlib-only Python twin of the same protocol |
| `examples/basic.mjs` | Shortest end-to-end demo (`DemoProvider`, default tools) |

## Core package (`core/src`)

### `agent.ts` — `TinyAgent`

- Builds system prompt from `DEFAULT_SYSTEM` + `ToolRegistry.describeForPrompt()`.
- Appends user message to `MessageMemory`, then loops up to `maxSteps` (default 8).
- Each step: `llm.complete(messages)` → `parseModelOutput()` for `<thought>`, `<tool_call>`, `<final_answer>`.
- Tool path: JSON `{ name, arguments }` → `registry.execute()` → tool result as assistant/tool message → next step.
- Emits typed `AgentEvent`s (`thought`, `tool_call`, `tool_result`, `answer`, `error`) for CLIs and the web UI.

### `tools.ts` — `ToolRegistry`

- Registers named tools with schemas for the prompt.
- Default builtins: `calculator`, `time_now`, `http_get`, `think`, `final_answer`.
- Single choke point for “what the model is allowed to do.”

### `memory.ts`

- `MessageMemory`: rolling chat transcript for the loop.
- `SummaryMemory`: optional long-term compaction (lesson 04).

### `llm.ts`

- `LLMProvider`: `complete(messages) → string`.
- `DemoProvider`: deterministic offline responses — **zero API keys**.
- `OpenAICompatibleProvider`: Chat Completions HTTP (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`).

### `patterns/`

- `react.ts`, `reflect.ts`, `multi.ts` — compositions on the same tag protocol.

### `types.ts`

Shared message, event, and config types.

## Wire protocol (model ↔ runtime)

```xml
<thought>brief reasoning</thought>
<tool_call>{"name":"TOOL_NAME","arguments":{...}}</tool_call>
<final_answer>user-facing answer</final_answer>
```

Parsing is regex + JSON on purpose — teachable in a lesson, not buried in a SDK.

## Web playground (`web/`)

- Imports `core/dist`.
- `PlaygroundDemoProvider` wraps `DemoProvider` and forwards completions as trace events.
- `TraceRail` renders the same stream as `examples/basic.mjs` logs.

Run from repo root: `npm run dev:web`.

## Python twin

Same classes and tags under `python/tinyagent/`. Conceptual parity with TypeScript core; not code-generated.

## Extension points

1. **Swap LLM** — `LLMProvider` or `OpenAICompatibleProvider`.
2. **Swap tools** — `new TinyAgent(llm, { tools: customRegistry })`.
3. **Observe** — `agent.on(event => …)`.
4. **Guardrails** — `maxSteps`, system prompt, post-checks (lesson 10).

## Build & entrypoints

```bash
cd core && npm install && npm run build
node examples/basic.mjs
node recipes/<name>.mjs
npm run dev:web
```

Lessons: `node lessons/<nn>/scratch.mjs` — no core build required.
