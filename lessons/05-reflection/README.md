# Lesson 05 — Reflection

One model wearing one hat often ships first-draft mistakes. **Reflection** runs three passes:

1. **Drafter** — fast answer
2. **Critic** — find errors, ambiguity, missing caveats
3. **Reviser** — merge critique into a final answer

`core/src/patterns/reflect.ts` implements this as **three `TinyAgent` instances** with different system prompts — no hidden magic.

## Run it

```bash
node scratch.mjs
```

The scratch uses fixed strings; your production stack swaps in real LLM calls.

## Next

**Lesson 06 — Multi-agent**. **Core:** `runReflectAgent()`.
