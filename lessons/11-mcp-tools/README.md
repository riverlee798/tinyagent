# Lesson 11 — MCP-style tools (concept)

[MCP](https://modelcontextprotocol.io/) (Model Context Protocol) is how many editors expose **discoverable tools** to models: a host implements `list_tools` and `call_tool`; the agent loop stays the same — only the transport changes.

| Concept | MCP host | tinyagent loop |
|---------|----------|----------------|
| Discovery | `list_tools()` → names + JSON schemas | Same info can seed the system prompt |
| Execution | `call_tool(name, args)` → structured result | Maps to `ToolRegistry.execute` |
| Agent wire format | Still your `<tool_call>` JSON | Bridge tool e.g. `mcp_call` |

`scratch.mjs` mocks a tiny catalog (`weather_lookup`, `echo`) — no subprocess, no stdio, no API keys.

## Mental model

```text
LLM ──► <tool_call> mcp_call ──► call_tool ──► observation ──► LLM
              ▲
              └── list_tools() informs what's legal
```

Production: run an MCP server in a sidecar and translate responses into `role: "tool"` messages.

## Run it

```bash
node scratch.mjs
```

## Next

**Lesson 12 — Streaming** (token chunks into the same loop).