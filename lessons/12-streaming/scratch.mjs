/** Lesson 12: mock token streaming into the agent parse loop */

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function streamTokens(text, onChunk, delayMs = 25) {
  const words = text.split(/(\s+)/);
  let buf = "";
  for (const piece of words) {
    buf += piece;
    onChunk(buf, piece);
    await sleep(delayMs);
  }
  return buf;
}

function parseIncremental(buf) {
  const thought = buf.match(/<thought>([\s\S]*?)<\/thought>/i)?.[1]?.trim();
  const finalAnswer = buf.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)?.[1]?.trim();
  const toolBlock = buf.match(/<tool_call>([\s\S]*?)<\/tool_call>/i)?.[1]?.trim();
  let toolCall;
  if (toolBlock) {
    try {
      const j = JSON.parse(toolBlock);
      if (j.name) toolCall = { name: j.name, arguments: j.arguments ?? {} };
    } catch {
      /* wait for more tokens */
    }
  }
  return { thought, toolCall, finalAnswer, complete: Boolean(finalAnswer || toolCall) };
}

const tools = {
  calculator: ({ expression }) => {
    const expr = String(expression ?? "").trim();
    if (!/^[\d\s+\-*/().]+$/.test(expr)) throw new Error("bad expr");
    return String(new Function(`"use strict"; return (${expr});`)());
  },
};

async function runTurn(label, completion) {
  console.log(`\n── ${label} (streaming) ──`);
  let lastLen = 0;
  const full = await streamTokens(completion, (buf) => {
    if (buf.length - lastLen >= 8 || buf.endsWith(">")) {
      process.stdout.write("\r\x1b[2K" + buf.slice(-72).replace(/\n/g, " ↵ "));
      lastLen = buf.length;
    }
  });
  console.log("\n");
  const parsed = parseIncremental(full);
  if (parsed.thought) console.log("💭", parsed.thought);
  if (parsed.toolCall) console.log("🔧", parsed.toolCall.name, parsed.toolCall.arguments);
  if (parsed.finalAnswer) console.log("✅", parsed.finalAnswer);
  return { full, parsed };
}

const turn1 =
  "<thought>Stream tokens, then compute.</thought>\n" +
  '<tool_call>{"name":"calculator","arguments":{"expression":"6 * 7"}}</tool_call>';

const { parsed: p1 } = await runTurn("assistant turn 1", turn1);
const observation = p1.toolCall ? tools.calculator(p1.toolCall.arguments) : "";
if (p1.toolCall) console.log("   observation →", observation);

const turn2 = `<final_answer>${observation} — computed while tokens arrived.</final_answer>`;
await runTurn("assistant turn 2", turn2);

console.log("\nDone. Same loop — chunk the UI, parse when tags close.");