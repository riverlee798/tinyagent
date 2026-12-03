# tinyagent cheat sheet

**One page.** Screenshot-friendly. [Repo](https://github.com/riverlee798/tinyagent) · [Playground](https://riverlee798.github.io/tinyagent/)

---

## Protocol tags

```text
<thought>brief reasoning</thought>
<tool_call>{"name":"TOOL_NAME","arguments":{...}}</tool_call>
<final_answer>user-facing text</final_answer>
```

| Piece | Parsed by | On tool path |
|-------|-----------|--------------|
| `thought` | regex → string | emit `AgentEvent` `thought` |
| `tool_call` | JSON inside XML | execute registry → `tool` message |
| `final_answer` | regex → string | emit `answer`, return |

Fallback: bare JSON with `"name"` if XML parse fails (`agent.ts`).

### One trace (sequence)

```mermaid
sequenceDiagram
  participant U as User
  participant A as TinyAgent
  participant M as LLM provider
  participant T as ToolRegistry
  U->>A: run(prompt)
  loop until final_answer or maxSteps
    A->>M: complete(messages)
    M-->>A: thought / tool_call / final_answer tags
    alt tool_call
      A->>T: execute(name, args)
      T-->>A: observation
      A->>A: append tool message
    else final_answer
      A-->>U: answer (+ AgentEvent stream)
    end
  end
```

---

## Builtin tools (`createDefaultRegistry`)

| Tool | Args | Notes |
|------|------|--------|
| `calculator` | `expression` (string) | Safe arithmetic only |
| `time_now` | — | UTC ISO timestamp |
| `http_get` | `url` (string) | GET public URLs; 8k truncate |
| `think` | `note` (string) | Scratchpad note |
| `final_answer` | `text` (string) | Tool-shaped answer (prefer XML tag in loop) |

Custom: `registry.register({ name, description, parameters, execute })`.

---

## TinyAgent API (TypeScript)

```ts
import { TinyAgent, DemoProvider, OpenAICompatibleProvider } from "./core/dist/index.js";

const agent = new TinyAgent(new DemoProvider(), {
  config: { maxSteps: 8, system: "..." },
});

agent.on((e) => {
  // thought | tool_call | tool_result | answer | error
});

const text = await agent.run("user question");
```

| `AgentEvent.type` | Fields |
|-------------------|--------|
| `thought` | `text` |
| `tool_call` | `name`, `args` |
| `tool_result` | `name`, `result` (`ok`, `output`, `data?`) |
| `answer` | `text` |
| `error` | `message` |

---

## DemoProvider vs OpenAICompatibleProvider

| | **DemoProvider** | **OpenAICompatibleProvider** |
|---|------------------|------------------------------|
| **Network** | None | `fetch` to Chat Completions API |
| **Keys** | Never | `OPENAI_API_KEY` (or ctor `apiKey`) |
| **Behavior** | Deterministic script (think → calc → answer) | Real model output; must follow tags |
| **Use when** | README, CI, lessons, classroom | Production, evals, real reasoning |
| **Config** | `new DemoProvider()` | `baseUrl`, `model`, `headers` env or ctor |

```ts
// Live model (OpenAI, DeepSeek, Ollama `/v1`, etc.)
const llm = new OpenAICompatibleProvider({
  apiKey: process.env.OPENAI_API_KEY,
  baseUrl: process.env.OPENAI_BASE_URL, // optional
  model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
});
```

Env: `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`.

---

## Commands

```bash
node lessons/00-quickstart/scratch.mjs   # 5-min tour, zero install
node lessons/11-mcp-tools/scratch.mjs    # MCP list_tools / call_tool mock
node lessons/12-streaming/scratch.mjs    # token chunks into parse loop
node lessons/13-eval-harness/scratch.mjs # dataset: tools + answer score
python python/examples/eval_harness.py   # Python twin of lesson 13
npm run build:core && npm run demo       # core + DemoProvider
npm run dev:web                          # local playground
```

Share a finished playground run via **Copy share link** (`?replay=` embeds the recorded trace).

**~575 lines** in `core/src`. MIT. Agents you can read in one sitting.