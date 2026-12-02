# Lesson 10 — Eval & Guardrails

Shipping an agent without measurement is guessing.

## Eval harness (minimal)

1. **Dataset** — `{ id, task, expect }` rows (regex or exact)
2. **Runner** — call your agent, collect output
3. **Score** — pass/fail per row, aggregate pass rate

`scratch.mjs` runs two tasks and exits non-zero on failure — CI-friendly.

## Guardrails (stack with eval)

| Guardrail | Where in TinyAgent |
|-----------|-------------------|
| Step limit | `config.maxSteps` |
| Tool allowlist | `ToolRegistry` |
| Output format | parser + repair prompt |
| PII / network | tool implementations (`http_get` blocks private hosts) |

Extend with golden transcripts, LLM-as-judge, or human spot checks.

## Run it

```bash
node scratch.mjs
```

## You are done with the tour

Re-read `lessons/INDEX.md`, then build on `@tinyagent/core` with `OpenAICompatibleProvider` when you are ready for live models.
