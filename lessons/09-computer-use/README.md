# Lesson 09 — Computer Use

**Computer use** closes the loop between **vision** and **action**:

1. `screenshot` → model receives a *description* of the UI (or raw image with a VLM)
2. Model chooses `click`, `type`, `scroll`, …
3. Environment updates → new screenshot

`scratch.mjs` uses text-only "screenshots" so you see the control flow without GPU or display automation.

## Production shape

- Capture framebuffer (OS APIs, remote desktop, browser CDP)
- Multimodal model proposes tool calls with coordinates
- Sandboxed executor injects input; rate-limit and confirm destructive actions

Same agent loop as lesson 01 — different tools.

## Run it

```bash
node scratch.mjs
```

## Next

**Lesson 10 — Eval & guardrails**.
