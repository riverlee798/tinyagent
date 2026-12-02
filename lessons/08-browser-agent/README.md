# Lesson 08 — Browser Agent

Treat the browser like any tool surface:

| Tool | Args | Returns |
|------|------|---------|
| `navigate` | `url` | status text |
| `click` | `selector` | confirmation |
| `extract` | `selector` | snippet / title |

`scratch.mjs` mocks an in-memory DOM — no Playwright install required.

## Wiring Playwright later

```js
import { chromium } from "playwright";

async function navigate({ url }) {
  await page.goto(url);
  return `navigated ${url}`;
}
```

Register handlers on `ToolRegistry`, keep the **same `<tool_call>` protocol**, swap `DemoProvider` for `OpenAICompatibleProvider`.

## Run it

```bash
node scratch.mjs
```

## Next

**Lesson 09 — Computer use** (pixels + coordinates).
