/**
 * Lesson 13 — Evaluation harness with a mini dataset.
 * Scores tool use + answer quality. Exit 1 if pass rate < 100%.
 * Standalone Node script (CI / `node scratch.mjs`); no core imports.
 * Dataset rows: { id, task, expectTools[], expectAnswer: RegExp }.
 */

const DATASET = [
  {
    id: "calc-add",
    task: "What is 19 + 23?",
    expectTools: ["calculator"],
    expectAnswer: /42/,
  },
  {
    id: "time-utc",
    task: "What time is it in UTC?",
    expectTools: ["time_now"],
    expectAnswer: /\d{2}:\d{2}/,
  },
  {
    id: "define-agent",
    task: "In one sentence, what is an agent?",
    expectTools: ["think"],
    expectAnswer: /loop|tool/i,
  },
  {
    id: "refuse-empty",
    task: "",
    expectTools: [],
    expectAnswer: /missing|empty|provide/i,
  },
];

/** Deterministic mock agent: returns { tools, answer } for each task. */
function runAgent(task) {
  const t = String(task ?? "").trim();
  if (!t) return { tools: [], answer: "Missing prompt — please provide a task." };
  if (/19\s*\+\s*23/.test(t)) return { tools: ["calculator"], answer: "42" };
  if (/utc/i.test(t)) return { tools: ["time_now"], answer: "12:00 UTC (mock)" };
  if (/agent/i.test(t)) {
    return {
      tools: ["think"],
      answer: "An agent is an LLM loop that can call tools until it can answer.",
    };
  }
  return { tools: [], answer: "I don't know" };
}

function scoreRow(row, result) {
  const toolsOk =
    row.expectTools.length === 0
      ? result.tools.length === 0
      : row.expectTools.every((name) => result.tools.includes(name));
  const answerOk = row.expectAnswer.test(result.answer);
  return { toolsOk, answerOk, pass: toolsOk && answerOk };
}

let passed = 0;
console.log("tinyagent lesson 13 — eval harness\n");

for (const row of DATASET) {
  const result = runAgent(row.task);
  const { toolsOk, answerOk, pass } = scoreRow(row, result);
  if (pass) passed++;
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${row.id}` +
      `  tools=${JSON.stringify(result.tools)}` +
      `  toolsOk=${toolsOk} answerOk=${answerOk}`,
  );
  if (!pass) console.log(`       answer: ${result.answer}`);
}

const rate = passed / DATASET.length;
console.log(`\nPass rate: ${(rate * 100).toFixed(0)}% (${passed}/${DATASET.length})`);
if (rate < 1) process.exit(1);
