/**
 * Research assistant — mock KB search → synthesize → cite (no API keys).
 * Build core first: npm run build:core
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const KB = [
  { id: "r1", title: "Attention Is All You Need", year: 2017, snippet: "Introduces the Transformer architecture using self-attention." },
  { id: "r2", title: "Scaling Laws for Neural Language Models", year: 2020, snippet: "Compute, data, and parameters predict loss power-laws." },
  { id: "r3", title: "Retrieval-Augmented Generation", year: 2021, snippet: "Conditions generation on retrieved passages to reduce hallucination." },
];

const search_kb = {
  name: "search_kb",
  description: "Search the local papers index by keyword.",
  parameters: { query: { type: "string", description: "Keywords", required: true } },
  execute(args) {
    const terms = String(args.query ?? "")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const hits = KB.filter((p) => {
      const blob = `${p.title} ${p.snippet}`.toLowerCase();
      return !terms.length || terms.some((t) => blob.includes(t));
    });
    return { ok: true, output: JSON.stringify(hits.slice(0, 3), null, 2) };
  },
};

const summarize_sources = {
  name: "summarize_sources",
  description: "Synthesize bullet points from search results JSON.",
  parameters: { notes: { type: "string", description: "Raw search output", required: true } },
  execute() {
    const bullets = [
      "Transformers replaced recurrence with multi-head self-attention for parallel training.",
      "Scaling laws suggest predictable returns from more compute and data before architecture leaps.",
      "RAG grounds answers in retrieved documents — a pattern this agent mimics with search_kb.",
    ];
    return { ok: true, output: bullets.map((b, i) => `${i + 1}. ${b}`).join("\n") };
  },
};

const cite = {
  name: "cite",
  description: "Format APA-style citations for paper ids.",
  parameters: { ids: { type: "string", description: "Comma-separated ids", required: true } },
  execute(args) {
    const ids = String(args.ids ?? "").split(",").map((s) => s.trim());
    const lines = ids.map((id) => {
      const p = KB.find((x) => x.id === id);
      return p ? `${p.title} (${p.year}) [${p.id}]` : `Unknown id ${id}`;
    });
    return { ok: true, output: lines.join("\n") };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [search_kb, summarize_sources, cite]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>I'll search the local index, synthesize, then cite.</thought>",
        '<tool_call>{"name":"search_kb","arguments":{"query":"transformer retrieval"}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) return '<tool_call>{"name":"summarize_sources","arguments":{"notes":"from search"}}</tool_call>';
    if (n === 2) return '<tool_call>{"name":"cite","arguments":{"ids":"r1,r2,r3"}}</tool_call>';
    return `<final_answer>Research brief (demo): Modern LLM systems combine Transformer encoders/decoders, scale predictably with compute, and increasingly use retrieval (RAG) for factual grounding. Citations: Attention Is All You Need (2017); Scaling Laws (2020); RAG (2021). Swap in OpenAICompatibleProvider for live literature review.</final_answer>`;
  },
};

const agent = new TinyAgent(provider, { tools: tools() });
agent.on((e) => {
  if (e.type === "thought") console.log("💭", e.text);
  if (e.type === "tool_call") console.log("🔧", e.name, e.args);
  if (e.type === "tool_result") console.log("   →", e.result.output.slice(0, 160));
  if (e.type === "answer") console.log("\n✅", e.text);
});

const task = "Give me a 3-paper briefing on transformers and retrieval for a stand-up.";
console.log("Task:", task);
const answer = await agent.run(task);
console.log("\n---\n", answer);