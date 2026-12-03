# Lesson 13 — Evaluation harness

Lesson 10 introduced a tiny pass/fail loop. This lesson levels up to a **dataset-driven harness**: each row expects both the **tools** that should fire and a regex on the **final answer**.

Linked from `lessons/INDEX.md` / CI (`node lessons/13-eval-harness/scratch.mjs`). No runtime API — docs only.

| Field | Meaning |
|-------|---------|
| `id` | Stable case name for CI logs |
| `task` | Prompt fed to the agent |
| `expectTools` | Names that must appear (empty = must call none) |
| `expectAnswer` | Regex scored against the answer string |

`scratch.mjs` runs a deterministic mock agent over four cases (math, time, definition, empty-prompt refusal) and **exits non-zero** if any case fails — the same signal CI expects.

## Why this matters

Production agents drift. A harness you can run offline catches “forgot to call the calculator” and “answered without tools” before you wire a live model.

## Run it

```bash
node scratch.mjs
```

## Graduation

Extend `DATASET` with your own tasks, then swap `runAgent` for `TinyAgent` + `DemoProvider` (or a live provider) without changing the scoring loop.
