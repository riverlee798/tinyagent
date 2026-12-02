/** Lesson 02: two tools + prompt catalog — mirrors ToolRegistry.describeForPrompt() */

const SYSTEM = `Respond with:
<thought>...</thought>
<tool_call>{"name":"NAME","arguments":{...}}</tool_call>
<final_answer>...</final_answer>
Tools:
- calculator: evaluate arithmetic expression { expression: string }
- time_now: current UTC ISO time (no args)
`;

const tools = {
  calculator: ({ expression }) => {
    if (!/^[\d\s+\-*/().]+$/.test(String(expression))) throw new Error("bad expr");
    return String(Function(`"use strict";return(${expression})`)());
  },
  time_now: () => new Date().toISOString(),
};

function parse(text) {
  const block = text.match(/<tool_call>([\s\S]*?)<\/tool_call>/i)?.[1]?.trim();
  const finalAnswer = text.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)?.[1]?.trim();
  let toolCall;
  if (block) toolCall = JSON.parse(block);
  return { toolCall, finalAnswer };
}

function mockModel(messages) {
  const n = messages.filter((m) => m.role === "tool").length;
  if (n === 0) return '<tool_call>{"name":"calculator","arguments":{"expression":"(9+3)*2"}}</tool_call>';
  if (n === 1) return '<tool_call>{"name":"time_now","arguments":{}}</tool_call>';
  const calc = messages.find((m) => m.name === "calculator")?.content ?? "?";
  const time = messages.at(-1)?.content ?? "";
  return `<final_answer>Expression = ${calc}; stamped at ${time}</final_answer>`;
}

const memory = [
  { role: "system", content: SYSTEM },
  { role: "user", content: "Compute (9+3)*2 and tell me the UTC time." },
];

for (let step = 1; step <= 5; step++) {
  const raw = mockModel(memory);
  memory.push({ role: "assistant", content: raw });
  const { toolCall, finalAnswer } = parse(raw);
  if (finalAnswer) {
    console.log(finalAnswer);
    process.exit(0);
  }
  if (toolCall?.name) {
    const out = tools[toolCall.name](toolCall.arguments ?? {});
    memory.push({ role: "tool", name: toolCall.name, content: out });
    console.log(`[${toolCall.name}]`, out);
  }
}
process.exit(1);