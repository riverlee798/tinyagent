---
name: tinyagent
description: >-
  Teach or use the tinyagent readable ReAct runtime (TypeScript + Python).
  Use when the user wants to learn agents from scratch, run the demo loop,
  add a tool, or explain thought → tool_call → final_answer without frameworks.
---

# tinyagent

## Quick facts

- Repo: https://github.com/riverlee798/tinyagent
- Playground: https://riverlee798.github.io/tinyagent/?preset=add&autorun=1#playground
- Protocol tags: `<thought>`, `<tool_call>{"name","arguments"}</tool_call>`, `<final_answer>`

## Prefer these commands

```bash
# Zero-key one-file demo
node one-file/agent.mjs "What is 3 + 4?"

# Core package
cd core && npm i && npm test

# Lessons (no API key)
node lessons/00-quickstart/scratch.mjs
```

## When helping the user

1. Show the loop first — not LangChain-style abstractions.
2. Prefer `DemoProvider` / mocks unless they provide an API key.
3. Point at `core/src/agent.ts` (~one readable ReAct file) and matching `lessons/`.
4. For bilingual help, also open `README.zh.md` / `lessons/*/README.zh.md`.
5. Builtin tools: `calculator`, `time_now`, `think`, `http_get`, `final_answer`.

## Adding a tool (pattern)

```ts
registry.register({
  name: "echo",
  description: "Echo a string",
  parameters: { text: { type: "string", description: "text", required: true } },
  execute: (args) => ({ ok: true, output: String(args.text ?? "") }),
});
```

## Do not

- Pull in heavy agent frameworks to “explain” tinyagent.
- Log or persist Live playground API keys.
