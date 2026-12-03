# Show HN / launch copy (paste-ready)

Use whichever title fits the platform. Links are stable.

---

## Title options

1. **Show HN: tinyagent – ~575 lines of TypeScript, one ReAct loop you can teach in a sitting**
2. **tinyagent – bilingual agent curriculum + live trace playground (no API key)**
3. **I open-sourced the smallest agent loop I'd actually put in a classroom**

---

## Show HN body (markdown)

Hi HN — I built **tinyagent** because every agent tutorial I found buried the actual control loop under frameworks.

**What it is:** a ~575-line TypeScript core (`TinyAgent`, `ToolRegistry`, `DemoProvider`) plus **13 bilingual lessons** (EN + 中文) that each run with `node scratch.mjs` — deterministic mocks, no network. Same XML protocol everywhere: `<thought>`, `<tool_call>`, `<final_answer>`.

**Try without cloning:**

- Live trace UI: https://riverlee798.github.io/tinyagent/
- Auto-run Chinese math demo: https://riverlee798.github.io/tinyagent/?preset=zhMath&autorun=1#playground
- Repo: https://github.com/riverlee798/tinyagent

**30-second local path:**

```bash
git clone https://github.com/riverlee798/tinyagent.git
cd tinyagent && node cli/bin.mjs "请计算 6 乘 7"
# or: cd lessons/00-quickstart && node scratch.mjs
```

If you want the real core build: `npm i && npm run build:core && npm run demo` (still works with `DemoProvider`, zero API key).

**Also included:** Python twin, twelve keyless recipes (git commit, SQL explainer, PR description, changelog, …), fourteen bilingual lessons (00–13), zero-dep `cli/bin.mjs`, shareable playground deep links (`?preset=zhMath&autorun=1`) plus recorded-trace permalinks (`?replay=`), and copy-as-`trace.md` for social posts.

**Who it's for:** instructors, learners, and engineers who want to *grep the loop* before adopting LangChain-scale stacks.

I'd love feedback on lesson ordering, whether the playground clarifies the trace, and what scratch lesson you'd add next. MIT licensed.

---

## Reddit (r/MachineLearning or r/LocalLLaMA style — shorter)

**tinyagent** — minimal ReAct agent in readable TS (~575 LOC) + 13 hands-on lessons with `node scratch.mjs` mocks (no API keys). Hosted playground shows thought → tool → result → answer: https://riverlee798.github.io/tinyagent/ · GitHub: https://github.com/riverlee798/tinyagent

Built for teaching: explicit tool XML, offline `DemoProvider`, optional OpenAI-compatible provider when you're ready. EN + Chinese READMEs per lesson.

---

## Twitter / X (280-ish chars)

Shipped **tinyagent**: one ReAct loop you can read in an afternoon, 13 bilingual scratch lessons, live trace playground (no key). https://riverlee798.github.io/tinyagent/ · https://github.com/riverlee798/tinyagent

---

## 小红书 / 社群（短段落）

**tinyagent** 把 Agent 最重要的一条循环拆成能直接 `node scratch.mjs` 跑的 13 节双语课（中英 README），核心 TypeScript 约 575 行，协议统一：思考 → 工具 → 观察 → 回答。在线演示不用 API Key：https://riverlee798.github.io/tinyagent/ ；仓库：https://github.com/riverlee798/tinyagent 。适合想先「看见循环」再上大框架的同学，欢迎 Star 和 PR。