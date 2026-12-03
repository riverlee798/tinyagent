# Delivery — Taipei midnight Dec 3, 2026

Final handoff doc (loop instruction). No prior `DELIVERY.md`. Linked from chat delivery; optional README. Dates: deadline 2026-12-04 00:00 Asia/Taipei; delivered ~01:00. User: 再给你一些时间，今晚12点交付.

**Deadline:** 2026-12-04 00:00 Asia/Taipei  
**Delivered:** 2026-12-04 ~01:00 Asia/Taipei  
**Repo:** https://github.com/riverlee798/tinyagent  
**Playground:** https://riverlee798.github.io/tinyagent/  
**Release:** https://github.com/riverlee798/tinyagent/releases/tag/v0.1.0  

## What shipped

A public, MIT-licensed **readable ReAct agent** project aimed at teaching the control loop (not another framework soup):

| Surface | Detail |
|---------|--------|
| **Core** | TypeScript `@tinyagent/core` — `TinyAgent`, tools, memory, patterns (`core/src` ≈ 608 LOC) |
| **Providers** | `DemoProvider` (zero API key) + `OpenAICompatibleProvider` |
| **Curriculum** | Bilingual lessons **00–13** (EN + 中文), including dataset eval harness |
| **Playground** | Hosted Vite + React live trace; presets; `trace.md` export; deep links; **`?replay=`** recorded shares |
| **Recipes** | **13** keyless domain agents (research → calendar triage) |
| **Python** | Stdlib twin + unit tests + `examples/eval_harness.py` |
| **CLI / one-file** | `cli/bin.mjs`, `one-file/agent.mjs` |
| **Docs** | README + README.zh, FAQ, Architecture, Compare, Roadmap, Show HN, Cheat sheet, Changelog, Good first issues, CITATION.cff |
| **CI / Pages** | GitHub Actions CI (core, recipes, lessons, Python, web) + Pages deploy |
| **Release** | GitHub Release **v0.1.0** |

## Late-evening upgrades (post noon → midnight)

- Framework **COMPARE** doc + CI recipe smokes  
- Playground Chinese **智能体** demo matching + **`?replay=`** recorded-trace shares  
- **Lesson 13** eval harness + Python twin  
- Recipes: **PR description**, **changelog**, **calendar triage**  
- Core tests: `maxSteps` + unknown tool  
- **CITATION.cff**, good-first-issue ideas, release badge, Ctrl/⌘+Enter hint  
- Repo description / topics / homepage updated on GitHub  

## How to try (zero key)

```bash
git clone https://github.com/riverlee798/tinyagent.git
cd tinyagent
node one-file/agent.mjs "请计算 6 乘 7"
# or open https://riverlee798.github.io/tinyagent/?preset=zhMath&autorun=1#playground
```

## Stars note

Stargazer count at delivery: **0**. The product trajectory is built for discoverability (playground, bilingual lessons, deep links, release, citation file); overnight stars are not guaranteed. Growth levers: Show HN draft in `docs/SHOW_HN.md`, shareable `?replay=` links, and the hosted demo.

## Stop criteria

Improvement loop (40m ticks until Taipei midnight) **stopped** at delivery. Remaining wishlist items (npm publish, playground GIF, WebLLM) are tracked in `docs/ROADMAP.md`.
