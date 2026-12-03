# Tinyagent (Python)

Stdlib-only mirror of `@tinyagent/core` for teaching agents without extra dependencies.

## Protocol

The model replies one step at a time using:

- `<thought>…</thought>` — private reasoning
- `<tool_call>{"name":"…","arguments":{…}}</tool_call>` — invoke a tool
- `<final_answer>…</final_answer>` — user-facing answer

## Quick start

```bash
cd python
python examples/basic.py
python examples/eval_harness.py   # Lesson 13 twin — dataset score, exit 1 on fail
```

Uses `DemoProvider` (no API key) and the default tool registry: `calculator`, `time_now`, `http_get`, `think`, `final_answer`.

## Swap in a real LLM

```python
import asyncio
from tinyagent import OpenAICompatibleProvider, TinyAgent

agent = TinyAgent(OpenAICompatibleProvider())  # OPENAI_API_KEY, OPENAI_BASE_URL, OPENAI_MODEL
asyncio.run(agent.run("What time is it UTC?"))
```

`OpenAICompatibleProvider` calls `POST {base}/chat/completions` via `urllib` — works with OpenAI, Ollama, DeepSeek, and other OpenAI-compatible APIs.

## Layout

| Module    | Role                                      |
|-----------|-------------------------------------------|
| `types.py`| Messages, tools, events                   |
| `llm.py`  | `DemoProvider`, `OpenAICompatibleProvider`|
| `tools.py`| `ToolRegistry` + safe builtins            |
| `memory.py` | `MessageMemory`, `SummaryMemory`        |
| `agent.py`| `TinyAgent` ReAct loop                    |

Optional install (editable): `pip install -e .` from this directory. Running `examples/basic.py` only needs the path bootstrap in the example.