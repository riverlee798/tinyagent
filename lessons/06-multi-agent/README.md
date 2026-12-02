# Lesson 06 — Multi-Agent

Specialists beat one generalist when tasks decompose cleanly.

Pattern used in `runCoordinatorWorker()` (`core/src/patterns/multi.ts`):

1. **Worker** — deep subtask with tools
2. **Coordinator** — user-facing synthesis

Each role is just a `TinyAgent` with its own system prompt. Shared LLM provider is fine.

## Run it

```bash
node scratch.mjs
```

## Design note

Pass **structured handoffs** (worker output as text) — not hidden state — so you can log and debug.

## Next

**Lesson 07 — Coding agent** with a filesystem sandbox.
