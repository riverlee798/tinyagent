/**
 * Personal tutor — explain → quiz → grade (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const explain_topic = {
  name: "explain_topic",
  description: "Teach a concept at a given level.",
  parameters: { topic: { type: "string", description: "Subject", required: true }, level: { type: "string", description: "beginner|intermediate", required: true } },
  execute(args) {
    const topic = String(args.topic ?? "photosynthesis");
    return {
      ok: true,
      output: `${topic}: Plants convert light → chemical energy (glucose) using chlorophyll in chloroplasts. Inputs: CO₂ + H₂O + light. Outputs: O₂ + sugars.`,
    };
  },
};

const quiz_user = {
  name: "quiz_user",
  description: "Return a short check-for-understanding question.",
  parameters: { topic: { type: "string", description: "Subject", required: true } },
  execute() {
    return { ok: true, output: "Q: Which gas do plants release during photosynthesis? (A) CO₂ (B) O₂ (C) N₂" };
  },
};

const grade_answer = {
  name: "grade_answer",
  description: "Score a multiple-choice response.",
  parameters: { choice: { type: "string", description: "A|B|C", required: true } },
  execute(args) {
    const c = String(args.choice ?? "").toUpperCase();
    if (c === "B") return { ok: true, output: "Correct! Oxygen is released. Next: try tracing the light-dependent reactions." };
    return { ok: true, output: `Not quite (${c}). Review the outputs line — plants release O₂.` };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [explain_topic, quiz_user, grade_answer]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Teach photosynthesis, quiz, then grade the student's answer B.</thought>",
        '<tool_call>{"name":"explain_topic","arguments":{"topic":"photosynthesis","level":"beginner"}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) return '<tool_call>{"name":"quiz_user","arguments":{"topic":"photosynthesis"}}</tool_call>';
    if (n === 2) return '<tool_call>{"name":"grade_answer","arguments":{"choice":"B"}}</tool_call>';
    return `<final_answer>Session complete (demo): You learned the photosynthesis inputs/outputs, answered the O₂ question correctly, and earned a nudge to study light-dependent reactions. Set OPENAI_API_KEY + OpenAICompatibleProvider for adaptive tutoring.</final_answer>`;
  },
};

const agent = new TinyAgent(provider, { tools: tools() });
agent.on((e) => {
  if (e.type === "thought") console.log("💭", e.text);
  if (e.type === "tool_result") console.log("   →", e.result.output);
  if (e.type === "answer") console.log("\n🎓", e.text);
});

console.log(await agent.run("Teach me photosynthesis like I'm 12, then quiz me."));