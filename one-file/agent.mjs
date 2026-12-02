#!/usr/bin/env node
/**
 * One-file teachable ReAct agent (~120 lines) — mock LLM, tools, same XML protocol.
 * No dependencies. Copy anywhere and run: node agent.mjs
 *
 * Full library, lessons, and playground: https://github.com/riverlee798/tinyagent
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

function parseModelOutput(text) {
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

/** Deterministic mock LLM — think → calculator → final_answer (like DemoProvider). */
function mockComplete(messages) {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const nums = lastUser.match(/\d+(\.\d+)?/g)?.map(Number) ?? [3, 4];
  const a = nums[0] ?? 3;
  const b = nums[1] ?? 4;
  const op = opOf(lastUser);
  const expr = op === "*" ? `${a} * ${b}` : op === "/" ? `${a} / ${b}` : op === "-" ? `${a} - ${b}` : `${a} + ${b}`;
  const toolTurns = messages.filter((m) => m.role === "tool").length;

  if (toolTurns === 0) {
    const thinkCall = JSON.stringify({
      name: "think",
      arguments: { note: `User asked: ${lastUser.slice(0, 60)}` },
    });
    return [
      "<thought>I'll note the question, then compute.</thought>",
      `<tool_call>${thinkCall}</tool_call>`,
    ].join("\n");
  }
  if (toolTurns === 1) {
    return `<tool_call>{"name":"calculator","arguments":{"expression":"${expr}"}}</tool_call>`;
  }
  const n = op === "*" ? a * b : op === "/" ? a / b : op === "-" ? a - b : a + b;
  return `<final_answer>${expr} = ${n}</final_answer>`;
}

function emit(label, detail) {
  console.log(label, detail);
}

const memory = [{ role: "user", content: QUESTION }];
const maxSteps = 8;

console.log("Question:", QUESTION);

for (let step = 1; step <= maxSteps; step++) {
  console.log(`\n--- step ${step}/${maxSteps} ---`);
  const raw = mockComplete(memory);
  memory.push({ role: "assistant", content: raw });
  const parsed = parseModelOutput(raw);

  if (parsed.thought) emit("💭 thought:", parsed.thought);
  if (parsed.finalAnswer) {
    emit("✅ answer:", parsed.finalAnswer);
    process.exit(0);
  }
  if (parsed.toolCall) {
    const { name, arguments: args } = parsed.toolCall;
    emit("🔧 tool_call:", name, args);
    const fn = tools[name];
    if (!fn) {
      console.error("Unknown tool:", name);
      process.exit(1);
    }
    const output = fn(args);
    emit("   → observe:", output);
    memory.push({ role: "tool", content: output });
  } else {
    memory.push({ role: "user", content: "Use <tool_call> or <final_answer>." });
  }
}

console.error(`Stopped after ${maxSteps} steps without <final_answer>.`);
process.exit(1);