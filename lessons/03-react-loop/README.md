# Lesson 03 — The ReAct Loop

**ReAct** = **Re**ason + **Act**. The model alternates:

1. **Thought** — what it believes and plans (`<thought>`)
2. **Action** — a tool call (`<tool_call>`)
3. **Observation** — tool output appended as a `tool` message
4. Loop until `<final_answer>`

This matches `TinyAgent.run()` in `core/src/agent.ts`, with events like `{ type: "thought" }` and `{ type: "tool_result" }`.

## Run it

```bash
node scratch.mjs
```

## Guardrail: maxSteps

Set `AgentConfig.maxSteps` (default 8) so runaway loops stop.

## Next

**Lesson 04 — Memory**. **Core:** `createReActAgent()` in `core/src/patterns/react.ts`.
