# Lesson 02 — Tool Calling

Models do not execute code by themselves. **Tools** are your contract: names, descriptions, and JSON arguments the model must emit inside `<tool_call>`.

TinyAgent’s `ToolRegistry` (`core/src/tools.ts`) does three jobs:

1. **Register** handlers by name
2. **Describe** them for the system prompt (`describeForPrompt()`)
3. **Run** `registry.run(name, args)` and return `{ ok, output }`

## JSON inside XML

The outer tag is XML (easy to regex). The inner payload is JSON (easy to `JSON.parse`):

```xml
<tool_call>{"name":"calculator","arguments":{"expression":"2+2"}}</tool_call>
```

`AgentConfig.toolProtocol` in core also allows leaning on raw JSON fallbacks — but tutorials standardize on the tag wrapper so parsing stays boring and reliable.

## Run it

```bash
node scratch.mjs
```

Watch the model chain `calculator` → `time_now` → `final_answer`.

## Design tips

- **One tool, one job** — composability beats mega-tools
- **String outputs** — tool results become the next user-visible context
- **Fail loud** — return error strings; let the model recover next step

## Next

**Lesson 03 — ReAct loop** — explicit Reason + Act with observations between steps.

**Core:** `createDefaultRegistry()` ships `calculator`, `time_now`, `http_get`, `think`, `final_answer`.