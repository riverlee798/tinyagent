/** Lesson 01: smallest agent loop — no core imports, no API keys */

const question = "What is 7 + 5?";

function mockModel(messages) {
  const toolTurns = messages.filter((m) => m.role === "tool").length;
  if (toolTurns === 0) {
    return [
      "<thought>User wants arithmetic.</thought>",
      '<tool_call>{"name":"add","arguments":{"a":7,"b":5}}</tool_call>',
    ].join("\n");
  }
  const last = messages.at(-1)?.content ?? "";
  return `<final_answer>The sum is ${last.trim()}.</final_answer>`;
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
  add: ({ a, b }) => String(Number(a) + Number(b)),
};

const memory = [{ role: "user", content: question }];

for (let step = 1; step <= 4; step++) {
  console.log(`\n--- step ${step} ---`);
  const raw = mockModel(memory);
  console.log("model:", raw.replace(/\n/g, " "));
  memory.push({ role: "assistant", content: raw });

  const { thought, toolCall, finalAnswer } = parse(raw);
  if (thought) console.log("thought:", thought);
  if (finalAnswer) {
    console.log("answer:", finalAnswer);
    process.exit(0);
  }
  if (toolCall) {
    const fn = tools[toolCall.name];
    if (!fn) throw new Error(`Unknown tool: ${toolCall.name}`);
    const out = fn(toolCall.arguments);
    console.log(`tool ${toolCall.name} →`, out);
    memory.push({ role: "tool", content: out });
  }
}

console.error("No answer within step limit");
process.exit(1);