# Lesson 00 — Quickstart (5 minutes)

**Goal:** See the whole agent loop once — tags, tool call, observation, answer — without installing anything except Node.

## Run it (30 seconds)

```bash
cd lessons/00-quickstart
node scratch.mjs
```

You should see:

1. An ASCII **tinyagent** banner
2. A **thought** line
3. A **calculator** tool call and its observation
4. A **final_answer**

No API key. No `npm install`. This is the same protocol `core/src/agent.ts` implements.

## What you just watched

| Tag | Meaning |
|-----|---------|
| `<thought>` | Model's private reasoning (shown in traces) |
| `<tool_call>` | JSON: `{ "name", "arguments" }` |
| tool observation | Result fed back as a `tool` message |
| `<final_answer>` | What the user gets; loop stops |

## Your next 4 minutes

1. **Read the loop in code** — open `scratch.mjs` (under 80 lines; parser + mock LLM + one tool).
2. **Lesson 01** — same loop, slower commentary: [../01-what-is-an-agent/](../01-what-is-an-agent/).
3. **Production loop** — from repo root after `npm run build:core`:

   ```bash
   node examples/basic.mjs
   ```

4. **Browser trace** — [live playground](https://riverlee798.github.io/tinyagent/) or `npm run dev:web`.

## Cheat sheet

One-page reference for tags, tools, and providers: [../../CHEATSHEET.md](../../CHEATSHEET.md).

If this saved you five minutes of spelunking, [star the repo](https://github.com/riverlee798/tinyagent).