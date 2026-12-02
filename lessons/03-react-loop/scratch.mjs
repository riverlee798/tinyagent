/** Lesson 03: ReAct — Thought → Action → Observation */

const tools = {
  search: ({ q }) => `results for: ${q}`,
  calculator: ({ expression }) => {
    if (!/^[\d\s+\-*/().]+$/.test(String(expression))) throw new Error("bad expr");
    return String(Function(`"use strict";return(${expression})`)());
  },
};

function parse(t) {
  const thought = t.match(/<thought>([\s\S]*?)<\/thought>/i)?.[1]?.trim();
  const fin = t.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)?.[1]?.trim();
  const call = t.match(/<tool_call>([\s\S]*?)<\/tool_call>/i)?.[1];
  return { thought, finalAnswer: fin, toolCall: call ? JSON.parse(call.trim()) : null };
}

function mock(msgs) {
  const obs = msgs.filter((m) => m.role === "tool").length;
  if (obs === 0) return "<thought>Need data before math.</thought>\n" + '<tool_call>{"name":"search","arguments":{"q":"population of Mars city"}}</tool_call>';
  if (obs === 1) return '<tool_call>{"name":"calculator","arguments":{"expression":"1200*1.5"}}</tool_call>';
  return "<final_answer>Estimated projected population: 1800 (demo numbers).</final_answer>";
}

const mem = [{ role: "user", content: "Project Mars city growth." }];
const MAX = 6;
for (let i = 1; i <= MAX; i++) {
  console.log(`\n[ReAct step ${i}]`);
  const raw = mock(mem);
  mem.push({ role: "assistant", content: raw });
  const p = parse(raw);
  if (p.thought) console.log("Reason:", p.thought);
  if (p.finalAnswer) { console.log("Answer:", p.finalAnswer); process.exit(0); }
  if (p.toolCall) {
    const out = tools[p.toolCall.name](p.toolCall.arguments ?? {});
    console.log("Act:", p.toolCall.name, "Observe:", out);
    mem.push({ role: "tool", content: out });
  }
}
process.exit(1);

