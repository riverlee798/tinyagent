# Lesson 04 — Memory

Agents need context. Two layers:

| Layer | What | TinyAgent |
|-------|------|-----------|
| Short-term | Recent messages | `MessageMemory` — FIFO capped list |
| Long-term | Compressed facts | `SummaryMemory` — summary + recent tail |

Short-term is cheap and faithful. Long-term trades detail for token budget.

## Run it

```bash
node scratch.mjs
```

Watch how a **summary system message** plus a **4-message window** shapes what the model would see.

## When to summarize

Summarize when turns exceed `maxMessages`, or on a schedule, or when the user says "start fresh topic."

## Next

**Lesson 05 — Reflection**. **Core:** `core/src/memory.ts`.
