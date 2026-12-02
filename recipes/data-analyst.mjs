/**
 * Data analyst — load CSV mock → aggregate → narrative insight (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

let lastCsv = "";

const CSV = `region,sku,revenue,units
North,Alpha,12000,400
North,Beta,8000,350
South,Alpha,15000,500
South,Beta,6000,280
East,Alpha,9000,300
East,Beta,11000,420`;

const load_dataset = {
  name: "load_dataset",
  description: "Load demo sales CSV into memory.",
  parameters: { name: { type: "string", description: "Dataset id", required: true } },
  execute() {
    lastCsv = CSV;
    return { ok: true, output: CSV };
  },
};

const aggregate = {
  name: "aggregate",
  description: "Compute totals by region from CSV text.",
  parameters: { csv: { type: "string", description: "CSV body", required: true } },
  execute(args) {
    const raw = String(args.csv ?? "");
    const body = raw === "loaded" ? lastCsv : raw;
    const lines = body.trim().split(/\r?\n/).slice(1);
    const byRegion = new Map();
    for (const line of lines) {
      const [region, , revenue] = line.replace(/\r$/, "").split(",");
      byRegion.set(region, (byRegion.get(region) ?? 0) + Number(revenue));
    }
    const rows = [...byRegion.entries()].sort((a, b) => b[1] - a[1]);
    return { ok: true, output: rows.map(([r, v]) => `${r}: $${v}`).join("\n") };
  },
};

const chart_note = {
  name: "chart_note",
  description: "Describe a chart to build from aggregates.",
  parameters: { focus: { type: "string", description: "Metric", required: true } },
  execute() {
    return {
      ok: true,
      output: "Bar chart: x=region, y=total revenue, color=sku split (stacked). Highlight South lead on Alpha.",
    };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [load_dataset, aggregate, chart_note]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Load Q4 slice, aggregate revenue, recommend visualization.</thought>",
        '<tool_call>{"name":"load_dataset","arguments":{"name":"q4-sales"}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) return '<tool_call>{"name":"aggregate","arguments":{"csv":"loaded"}}</tool_call>';
    if (n === 2) return '<tool_call>{"name":"chart_note","arguments":{"focus":"revenue_by_region"}}</tool_call>';
    return `<final_answer>Analyst report (demo): South leads total revenue ($21,000), driven by Alpha SKU. North is second ($20,000). Recommend stacked regional bar chart and investigate Beta underperformance in South. Plug in OpenAICompatibleProvider + real warehouse SQL for live analytics.</final_answer>`;
  },
};

const agent = new TinyAgent(provider, { tools: tools() });
agent.on((e) => {
  if (e.type === "tool_call") console.log("🔧", e.name);
  if (e.type === "tool_result") console.log("   →", e.result.output);
  if (e.type === "answer") console.log("\n📊", e.text);
});

console.log(await agent.run("Summarize Q4 sales by region and tell me what to chart."));