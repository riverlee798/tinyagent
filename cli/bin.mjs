#!/usr/bin/env node
/**
 * npx tinyagent "What is 3 + 4?"
 * Zero dependencies. Same ReAct tags as https://github.com/riverlee798/tinyagent
 */
const QUESTION = process.argv.slice(2).join(" ") || "What is 3 + 4?";

const tools = {
  think({ note }) {
    return `noted: ${note ?? "(no note)"}`;
  },
  calculator({ expression }) {
    const expr = String(expression ?? "").trim();
    if (!/^[\d\s+\-*/().]+$/.test(expr)) throw new Error("Only basic arithmetic allowed");
    return String(Function(`"use strict";return(${expr})`)());
  },
};

function parse(text) {
  const thought = text.match(/<thought>([\s\S]*?)<\/thought>/i)?.[1]?.trim();
  const finalAnswer = text.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)?.[1]?.trim();
  const block = text.match(/<tool_call>([\s\S]*?)<\/tool_call>/i)?.[1]?.trim();
  let toolCall;
  if (block) {
    const j = JSON.parse(block);
    if (j.name) toolCall = { name: j.name, arguments: j.arguments ?? {} };
  }
  return { thought, toolCall, finalAnswer };
}

function opOf(text) {
  if (/multiply|times|乘|\*/i.test(text)) return "*";
  if (/divide|除|\//i.test(text)) return "/";
  if (/minus|subtract|减/i.test(text) || /\d\s*-\s*\d/.test(text)) return "-";
  return "+";
}

function mockComplete(messages) {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const nums = lastUser.match(/\d+(\.\d+)?/g)?.map(Number) ?? [3, 4];
  const a = nums[0] ?? 3;
  const b = nums[1] ?? 4;
  const op = opOf(lastUser);
  const expr = op === "*" ? `${a} * ${b}` : op === "/" ? `${a} / ${b}` : op === "-" ? `${a} - ${b}` : `${a} + ${b}`;
  const toolTurns = messages.filter((m) => m.role === "tool").length;
  if (toolTurns === 0) {
    return [
      `<thought>I'll note the question, then compute.</thought>`,
      `<tool_call>{"name":"think","arguments":{"note":"User asked: ${lastUser.slice(0, 80)}"}}</tool_call>`,
    ].join("\n");
  }
  if (toolTurns === 1) {
    return `<tool_call>{"name":"calculator","arguments":{"expression":"${expr}"}}</tool_call>`;
  }
  const result = op === "*" ? a * b : op === "/" ? a / b : op === "-" ? a - b : a + b;
  return `<final_answer>${expr} = ${result}</final_answer>`;
}

const memory = [{ role: "user", content: QUESTION }];
console.log(`tinyagent · ${QUESTION}\n`);
for (let step = 1; step <= 6; step++) {
  const raw = mockComplete(memory);
  memory.push({ role: "assistant", content: raw });
  const parsed = parse(raw);
  if (parsed.thought) console.log(`💭 ${parsed.thought}`);
  if (parsed.finalAnswer) {
    console.log(`✅ ${parsed.finalAnswer}`);
    process.exit(0);
  }
  if (parsed.toolCall) {
    const fn = tools[parsed.toolCall.name];
    const output = fn ? fn(parsed.toolCall.arguments) : `unknown tool ${parsed.toolCall.name}`;
    console.log(`🔧 ${parsed.toolCall.name} → ${output}`);
    memory.push({ role: "tool", content: String(output) });
  }
}
console.error("stopped without final_answer");
process.exit(1);
