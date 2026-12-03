# FAQ

## Do I need an API key?

No. `DemoProvider`, `one-file/agent.mjs`, every `lessons/*/scratch.mjs`, and the [hosted playground](https://riverlee798.github.io/tinyagent/) run without keys.

## Is this another LangChain?

No. tinyagent is the **loop itself** — thought → tool → observation → answer — in a few hundred readable lines. Frameworks are optional *after* you understand that.

## TypeScript or Python?

Both. Start with TypeScript `core/` or the Python twin under `python/`. Same protocol tags in both.

## How do I try it in 10 seconds?

```bash
node one-file/agent.mjs "请计算 6 乘 7"
```

Or open: https://riverlee798.github.io/tinyagent/?preset=zhMath&autorun=1#playground

## How do I share a finished playground run?

After **Run**, click **Copy share link**. The URL includes a `?replay=` payload so recipients see the same recorded trace without re-running. Preset/autorun links still work for fresh demos.

## Can I use DeepSeek / Ollama / OpenAI?

Yes. Point `OpenAICompatibleProvider` at any OpenAI-compatible base URL.

## Where should I contribute?

Lessons, translations, recipes, playground UX, and core bugfixes. See [CONTRIBUTING.md](../CONTRIBUTING.md).
