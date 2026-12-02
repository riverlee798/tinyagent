# Lesson 07 — Coding Agent

Coding agents need **file tools** — and a hard **sandbox boundary**.

`scratch.mjs` implements:

- `write_file({ path, content })`
- `read_file({ path })`

Paths resolve under `lessons/07-coding-agent/sandbox/` only. Attempts to escape (`../`) throw.

## Run it

```bash
node scratch.mjs
```

Creates `sandbox/hello.txt` and reads it back.

## Safety checklist

- Resolve with `path.resolve` + prefix check
- Never accept absolute paths from the model
- Optional: max file size, extension allowlist

## Next

**Lesson 08 — Browser agent**. Register similar tools on `ToolRegistry` in core when you graduate from scratch.
