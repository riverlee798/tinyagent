# Lesson 12 — Streaming into the loop

Streaming does **not** replace the agent loop. The model still emits the same tags; you just receive **prefixes** of the completion until `</tool_call>` or `</final_answer>` closes.

| Phase | What streams | What the host does |
|-------|----------------|---------------------|
| UX | Partial text on screen | Throttle redraws; optional cancel |
| Parse | Growing buffer | Regex/JSON parse when closing tag arrives |
| Tools | Full `<tool_call>` | Execute only after JSON is valid |

`scratch.mjs` splits a mock completion into word-sized chunks, updates a one-line preview, then parses like a blocking `complete()`.

## Tie-in to core

`OpenAICompatibleProvider` can use `stream: true`; accumulate chunks in `agent.ts` before tool execution — never fire tools on half a JSON object.

## Run it

```bash
node scratch.mjs
```

## Graduation

Continue to [Lesson 13 — Evaluation harness](../13-eval-harness/), or skim [`lessons/INDEX.md`](../INDEX.md), then run `npm run build:core` and swap in a live provider when ready.