# Lesson 01 — What is an Agent?

An **agent** is not magic. It is a loop:

1. You send a **goal** (user message).
2. A **model** proposes what to do next (text with structured tags).
3. You **parse** that text into either a tool call or a final answer.
4. You **execute** tools and feed results back.
5. Repeat until you have an answer.

That is the whole game. Frameworks add memory, safety, and nicer APIs — but the loop stays the same.

## Run it

```bash
node scratch.mjs
```

You should see two steps: a tool call, then `<final_answer>`.

## The protocol (preview)

TinyAgent standardizes model output with XML tags and JSON inside tool calls — same as `core/src/agent.ts`:

```
<thought>brief reasoning</thought>
<tool_call>{"name":"TOOL","arguments":{...}}</tool_call>
<final_answer>user-facing text</final_answer>
```

`scratch.mjs` implements a toy parser and one tool (`add`). The **mock model** is deterministic: no API key required.

## Mental model

| Piece | Role |
|-------|------|
| Messages | Growing transcript (user, assistant, tool) |
| LLM | Function `messages → string` |
| Parser | Pulls `thought`, `tool_call`, or `final_answer` |
| Tools | Named functions the model can invoke |

## Next

**Lesson 02 — Tool calling** — register multiple tools and document them for the prompt.

**Core:** When ready, read `core/src/agent.ts` and try `DemoProvider` from `core/src/llm.ts`.