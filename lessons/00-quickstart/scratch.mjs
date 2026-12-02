/**
 * Lesson 00 — 5-minute tour. No core imports. No API keys.
 */

const R = "\x1b[0m";
const dim = "\x1b[2m";
const bold = "\x1b[1m";
const cyan = "\x1b[36m";
const green = "\x1b[32m";
const yellow = "\x1b[33m";
const magenta = "\x1b[35m";

console.log(`
${cyan}${bold}╔══════════════════════════════════════════════════════════════╗
║  ████████╗██╗███╗   ██╗██╗   ██╗ █████╗  ██████╗ ███████╗███╗   ██╗████████╗  ║
║  ╚══██╔══╝██║████╗  ██║╚██╗ ██╔╝██╔══██╗██╔════╝ ██╔════╝████╗  ██║╚══██╔══╝  ║
║     ██║   ██║██╔██╗ ██║ ╚████╔╝ ███████║██║  ███╗█████╗  ██╔██╗ ██║   ██║     ║
║     ██║   ██║██║╚██╗██║  ╚██╔╝  ██╔══██║██║   ██║██╔══╝  ██║╚██╗██║   ██║     ║
║     ██║   ██║██║ ╚████║   ██║   ██║  ██║╚██████╔╝███████╗██║ ╚████║   ██║     ║
║     ╚═╝   ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝  ╚═══╝   ╚═╝     ║
╠══════════════════════════════════════════════════════════════╣
║  ${dim}5-minute tour · thought → tool → observation → answer${R}${cyan}           ║
║  ${dim}Next: lessons/01-what-is-an-agent · star github.com/riverlee798/tinyagent${R}${cyan} ║
╚══════════════════════════════════════════════════════════════╝${R}
`);

const question = "What is 12 plus 8?";
console.log(`${bold}You:${R} ${question}\n`);

function mockModel(messages) {
  const toolTurns = messages.filter((m) => m.role === "tool").length;
  if (toolTurns === 0) {
    return [
      "<thought>Parse the math question, then compute.</thought>",
      '<tool_call>{"name":"calculator","arguments":{"expression":"12 + 8"}}</tool_call>',
    ].join("\n");
  }
  const last = messages.at(-1)?.content ?? "";
  return `<final_answer>${last.trim()} — that's your answer.</final_answer>`;
}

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

const tools = {
  calculator: ({ expression }) => {
    const expr = String(expression ?? "").trim();
    if (!/^[\d\s+\-*/().]+$/.test(expr)) throw new Error("Only basic arithmetic");
    return String(new Function(`"use strict"; return (${expr});`)());
  },
};

const memory = [{ role: "user", content: question }];

for (let step = 1; step <= 4; step++) {
  console.log(`${dim}── step ${step} ──${R}`);
  const raw = mockModel(memory);
  memory.push({ role: "assistant", content: raw });

  const { thought, toolCall, finalAnswer } = parse(raw);
  if (thought) console.log(`${magenta}💭 thought${R}  ${thought}`);
  if (finalAnswer) {
    console.log(`\n${green}${bold}✅ final_answer${R}\n   ${finalAnswer}\n`);
    console.log(`${yellow}Done.${R} Open ${bold}lessons/INDEX.md${R} for the full curriculum.`);
    process.exit(0);
  }
  if (toolCall) {
    console.log(`${cyan}🔧 tool_call${R} ${toolCall.name}(${JSON.stringify(toolCall.arguments)})`);
    const out = tools[toolCall.name](toolCall.arguments);
    console.log(`${dim}   observation →${R} ${out}`);
    memory.push({ role: "tool", content: out });
  }
}

console.error("No answer within step limit");
process.exit(1);