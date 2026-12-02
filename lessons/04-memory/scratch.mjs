/** Lesson 04: short-term buffer vs long-term summary */

class ShortTerm { constructor(max = 4) { this.max = max; this.items = []; }
  push(m) { this.items.push(m); if (this.items.length > this.max) this.items.shift(); }
  all() { return [...this.items]; }
}

class LongTerm { constructor() { this.summary = ""; }
  setSummary(s) { this.summary = s; }
  asSystem() { return this.summary ? `Summary:\n${this.summary}` : ""; }
}

const short = new ShortTerm(4);
const long = new LongTerm();
const transcript = [];
for (const line of ["User: hi", "Asst: hello", "User: remember 42", "Asst: noted", "User: what's important?", "Asst: the number 42"]) {
  transcript.push(line);
  short.push({ role: "log", content: line });
}
long.setSummary("User cares about the number 42.");
const context = [
  { role: "system", content: long.asSystem() },
  ...short.all(),
  { role: "user", content: "Recap in one sentence." },
];
console.log("Context sent to model:");
for (const m of context) console.log(`- ${m.role}: ${m.content.slice(0, 60)}`);
console.log("\nMock answer: You asked me to remember 42 — that's the key fact.");
