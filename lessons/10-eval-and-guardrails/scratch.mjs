/** Lesson 10: tiny eval harness + guardrails */

const DATASET = [
  { id: "math-1", task: "What is 3*7?", expect: /21/ },
  { id: "geo-1", task: "Capital of Japan?", expect: /Tokyo/i },
];

function agent(task) {
  if (/3\*7/.test(task)) return "21";
  if (/Japan/.test(task)) return "Tokyo";
  return "I don't know";
}

function score(output, re) { return re.test(output) ? 1 : 0; }

const MAX_STEPS = 8;
let total = 0;
for (const row of DATASET) {
  let steps = 0;
  let out = "";
  while (steps < MAX_STEPS) {
    steps++;
    out = agent(row.task);
    if (out) break;
  }
  const ok = steps <= MAX_STEPS && score(out, row.expect);
  total += ok ? 1 : 0;
  console.log(`${row.id}: steps=${steps} pass=${ok} output="${out}"`);
}
const rate = total / DATASET.length;
console.log(`\nPass rate: ${(rate * 100).toFixed(0)}% (${total}/${DATASET.length})`);
if (rate < 1) process.exit(1);
