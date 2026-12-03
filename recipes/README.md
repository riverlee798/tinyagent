# Agent recipes

Thirteen self-contained demos built on `@tinyagent/core`. Each recipe uses a **scripted LLM provider** (no API keys) and domain-specific tools that follow the same protocol as production agents:

```text
<thought>…</thought>
<tool_call>{"name":"…","arguments":{…}}</tool_call>
<final_answer>…</final_answer>
```

## Prerequisites

```bash
npm run build:core
```

## Run

| Recipe | Command | What it shows |
|--------|---------|----------------|
| Research assistant | `node recipes/research-assistant.mjs` | KB search → synthesis → citations |
| Code reviewer | `node recipes/code-reviewer.mjs` | Static review checklist on a snippet |
| Data analyst | `node recipes/data-analyst.mjs` | CSV load → aggregate → chart guidance |
| Customer support | `node recipes/customer-support.mjs` | Order lookup → policy → reply draft |
| Personal tutor | `node recipes/personal-tutor.mjs` | Explain → quiz → grade loop |
| Travel planner | `node recipes/travel-planner.mjs` | Destinations → weather → itinerary |
| Meeting notes | `node recipes/meeting-notes.mjs` | Transcript → decisions → action items |
| Git commit message | `node recipes/git-commit-message.mjs` | Diff → classify → conventional commit |
| SQL explainer | `node recipes/sql-explainer.mjs` | Parse → plan → plain-English explain |
| Email triage | `node recipes/email-triage.mjs` | Inbox mock → classify → draft reply |
| PR description | `node recipes/pr-description.mjs` | Branch diff → risk → markdown PR body |
| Changelog | `node recipes/changelog.mjs` | Commits → bucket → Keep a Changelog draft |
| Calendar triage | `node recipes/calendar-triage.mjs` | Events → prioritize → agenda draft |

## Going live

Replace the inline `provider` object with `OpenAICompatibleProvider` from `core/dist/index.js` and point tools at your real APIs (Notion, warehouse, CRM, LMS). Keep the tool names and `TinyAgent` loop unchanged — only the LLM and `execute` bodies change.