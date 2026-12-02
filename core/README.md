# @tinyagent/core

A **tiny** TypeScript agent runtime you can read in an afternoon — no LangChain, no magic.

## 30-second start

```bash
cd core
npm install
npm run build
node ../examples/basic.mjs
```

You will see a **DemoProvider** agent think, call `think` + `calculator`, then answer — **no API key**.

## Use a real model

```ts
import { TinyAgent, OpenAICompatibleProvider } from "@tinyagent/core";

const agent = new TinyAgent(new OpenAICompatibleProvider({
  apiKey: process.env.OPENAI_API_KEY,
  // baseUrl: "http://localhost:11434/v1", // Ollama
  // model: "llama3.2",
}));

agent.on((e) => console.log(e.type, e));
const answer = await agent.run("What is 15 * 7?");
```

## Teaching layout

| File | Idea |
|------|------|
| `src/types.ts` | Messages, tools, events |
| `src/llm.ts` | Pluggable `LLMProvider` + offline demo |
| `src/tools.ts` | `ToolRegistry` + safe builtins |
| `src/memory.ts` | Ring buffer + summary stub |
| `src/agent.ts` | ReAct loop + `<tool_call>` JSON protocol |
| `src/patterns/*` | ReAct, reflect, coordinator/worker |

## Tool protocol (easy to teach)

```xml
<thought>I should add the numbers.</thought>
<tool_call>{"name":"calculator","arguments":{"expression":"12+8"}}</tool_call>
```

Then after observing the tool result, the model emits:

```xml
<final_answer>20</final_answer>
```

## Patterns

```ts
import { createReActAgent } from "@tinyagent/core/patterns/react";
import { runReflectAgent } from "@tinyagent/core/patterns/reflect";
import { runCoordinatorWorker } from "@tinyagent/core/patterns/multi";
```

## License

MIT
