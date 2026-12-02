# Why readable agents beat framework soup

**Most agent tutorials teach you the imports. tinyagent teaches you the loop.**

Framework stacks are built for integration at scale: retrievers, vector stores, callback managers, runnable graphs, and adapters for every vendor message shape. That is valuable in production. It is **poison** when your goal is to understand what an agent actually does between "user message" and "final answer."

An agent is not a bag of abstractions. It is a **control loop**:

```text
thought → (optional) tool_call → observation → … → final_answer
```

If you cannot point to the file where that loop lives, you do not own the behavior — the framework does.

---

## What "framework soup" optimizes for

| Optimize for | Cost |
|--------------|------|
| Plugin ecosystems | The loop is split across ten modules |
| Compatibility shims | Protocol is implicit, not grep-able |
| Demo notebooks | Keys, cloud, or custom mocks you maintain |
| "Batteries included" | You ship features you never read |

You get velocity **after** you already know the machine. You do not get clarity **while** you are learning.

---

## What tinyagent optimizes for

| Principle | How |
|-----------|-----|
| **One sitting** | The TypeScript core fits in `core/src` — read it top to bottom |
| **One protocol** | `<thought>`, `<tool_call>`, `<final_answer>` everywhere: core, lessons, recipes, web, Python twin |
| **Zero-key demos** | `DemoProvider` and scripted recipe providers — classrooms and CI without secrets |
| **Fork-friendly** | Swap the LLM, keep the loop; swap tools, keep the tags |

You learn by **diffing** the loop, not by tracing indirection through a dependency graph.

---

## When to use a framework anyway

Use LangChain, LlamaIndex, or your platform's agent SDK when you need:

- Production connectors you will not maintain yourself
- Observability and deployment patterns baked in
- A team that already standardizes on that stack

Use **tinyagent** when you need:

- To teach or be taught the ReAct pattern without ceremony
- A minimal fork you can rename and ship
- A reference implementation that stays honest as models change

---

## The manifesto (one paragraph)

**Readable agents beat framework soup** because cognition lives in the loop, not in the wrapper. tinyagent keeps the wrapper thin so the loop stays visible: memory append, LLM complete, parse tags, execute tool, repeat until answer. That is the whole game. Everything else is optional icing you add *after* you can explain the game in your own words.

→ Back to [README](../README.md) · Try the [live playground](https://riverlee798.github.io/tinyagent/)