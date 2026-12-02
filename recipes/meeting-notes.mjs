/**
 * Meeting notes — transcript chunk → decisions → action items (no API keys).
 * Build core first: npm run build:core
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const TRANSCRIPT = `
Standup — Product sync
Alex: API latency spiked 2× since Tuesday; likely new embedding batch job.
Sam: Propose circuit breaker on /search and cap batch concurrency to 4.
Jordan: Design review moved to Friday; need wireframes for export flow by EOD Wed.
Alex: I'll open a ticket and page infra if P95 > 800ms tomorrow.
Sam: Decision: ship breaker behind feature flag, default off for enterprise tier.
`;

const load_transcript = {
  name: "load_transcript",
  description: "Load a meeting transcript slice (mock).",
  parameters: { meeting_id: { type: "string", description: "Meeting id", required: true } },
  execute(args) {
    const id = String(args.meeting_id ?? "standup-1203");
    return { ok: true, output: `Meeting ${id}\n${TRANSCRIPT.trim()}` };
  },
};

const extract_decisions = {
  name: "extract_decisions",
  description: "Pull explicit decisions from transcript text.",
  parameters: { text: { type: "string", description: "Transcript body", required: false } },
  execute() {
    const decisions = [
      "Ship search circuit breaker behind feature flag (default off for enterprise).",
      "Cap embedding batch concurrency at 4.",
      "Design review rescheduled to Friday; export wireframes due Wednesday EOD.",
    ];
    return { ok: true, output: decisions.map((d, i) => `${i + 1}. ${d}`).join("\n") };
  },
};

const extract_action_items = {
  name: "extract_action_items",
  description: "List owners and due hints for follow-ups.",
  parameters: { format: { type: "string", description: "markdown|plain", required: true } },
  execute() {
    const items = [
      { owner: "Alex", task: "Open infra ticket; alert if P95 > 800ms tomorrow", due: "2026-12-04" },
      { owner: "Sam", task: "Implement breaker + concurrency cap behind flag", due: "2026-12-08" },
      { owner: "Jordan", task: "Deliver export flow wireframes", due: "2026-12-03" },
    ];
    return {
      ok: true,
      output: items.map((a) => `- [ ] **${a.owner}**: ${a.task} (by ${a.due})`).join("\n"),
    };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [load_transcript, extract_decisions, extract_action_items]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Load transcript, list decisions, then action items with owners.</thought>",
        '<tool_call>{"name":"load_transcript","arguments":{"meeting_id":"standup-1203"}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) return '<tool_call>{"name":"extract_decisions","arguments":{}}</tool_call>';
    if (n === 2) return '<tool_call>{"name":"extract_action_items","arguments":{"format":"markdown"}}</tool_call>';
    return `<final_answer>Meeting summary (demo): Decisions — circuit breaker behind flag, batch cap 4, design review Friday. Actions — Alex monitors latency/ticket; Sam implements breaker; Jordan wireframes by Wed. Pipe real Zoom/Meet transcripts and OpenAICompatibleProvider for live summarization.</final_answer>`;
  },
};

const agent = new TinyAgent(provider, { tools: tools() });
agent.on((e) => {
  if (e.type === "thought") console.log("💭", e.text);
  if (e.type === "tool_call") console.log("🔧", e.name);
  if (e.type === "answer") console.log("\n📝", e.text);
});

console.log(await agent.run("Summarize today's standup: decisions and action items with owners."));