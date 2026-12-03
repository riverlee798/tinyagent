# Contributing to TinyAgent

Thanks for helping learners and hackers understand agents in small, runnable steps.

## What we welcome

- **Lessons** under `lessons/` — README pairs (EN + `README.zh.md`), one `scratch.mjs` per lesson
- **Core fixes** in `core/` — keep the teachable surface small; document breaking changes
- **Translations** — natural Chinese, not literal word-for-word
- **Bug reports** — repro with `node scratch.mjs` output
- **Starter ideas** — see [docs/GOOD_FIRST_ISSUES.md](docs/GOOD_FIRST_ISSUES.md)

## Lesson conventions

1. **Progressive disclosure** — `scratch.mjs` stays under ~80 lines and **must not** import from `core/`. Show the idea in plain Node first.
2. **Runnable without keys** — use mocks; `node scratch.mjs` should exit 0.
3. **Protocol alignment** — tool calls use the same tags as `core/src/agent.ts`:
   - `<thought>…</thought>`
   - `<tool_call>{"name":"…","arguments":{…}}</tool_call>`
   - `<final_answer>…</final_answer>`
4. **Two READMEs** — `README.md` (English) and `README.zh.md` (中文), same structure.
5. **Link forward** — each lesson ends with “next lesson” and “see also in core/”.

## Pull request checklist

- [ ] Ran `node scratch.mjs` in the changed lesson folder(s)
- [ ] Updated `lessons/INDEX.md` and `lessons/INDEX.zh.md` if adding or renaming a lesson
- [ ] No secrets, API keys, or live network calls in lesson scratches (mocks only)
- [ ] Coding-agent file tools stay inside `./sandbox` or a documented temp dir

## Development (core package)

```bash
cd core
npm install
npm run build
```

## Code style

- TypeScript in `core/`, plain `.mjs` in lessons (Node 18+)
- Prefer clarity over cleverness — this repo is a textbook with batteries included
- Comments explain *why*, not *what* the syntax already says

## Questions

Open a GitHub issue with the lesson number and what you expected vs what happened.