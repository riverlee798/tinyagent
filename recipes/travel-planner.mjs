/**
 * Travel planner — destinations → weather → itinerary (no API keys).
 * Build core first: npm run build:core
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const DESTINATIONS = {
  kyoto: {
    name: "Kyoto",
    region: "Japan",
    highlights: ["Fushimi Inari", "Arashiyama bamboo", "Gion evenings"],
    bestMonths: ["Mar", "Apr", "Oct", "Nov"],
  },
  lisbon: {
    name: "Lisbon",
    region: "Portugal",
    highlights: ["Alfama", "Belém pastries", "Sintra day trip"],
    bestMonths: ["Apr", "May", "Sep", "Oct"],
  },
};

const search_destinations = {
  name: "search_destinations",
  description: "Look up destination facts by keyword.",
  parameters: { query: { type: "string", description: "City or theme", required: true } },
  execute(args) {
    const q = String(args.query ?? "").toLowerCase();
    const hits = Object.entries(DESTINATIONS)
      .filter(([key, d]) => key.includes(q) || d.region.toLowerCase().includes(q) || d.highlights.some((h) => h.toLowerCase().includes(q)))
      .map(([, d]) => d);
    return { ok: true, output: JSON.stringify(hits.length ? hits : Object.values(DESTINATIONS), null, 2) };
  },
};

const weather_window = {
  name: "weather_window",
  description: "Return a mock seasonal weather summary for a city.",
  parameters: { city: { type: "string", description: "City name", required: true }, month: { type: "string", description: "Three-letter month", required: true } },
  execute(args) {
    const city = String(args.city ?? "Kyoto");
    const month = String(args.month ?? "Apr").slice(0, 3);
    const table = {
      Mar: "Mild, cherry blossoms starting; light jacket.",
      Apr: "Peak hanami season; busy but gorgeous; 10–20°C.",
      Oct: "Clear skies, foliage; comfortable walking weather.",
      Nov: "Cool evenings; pack layers for temple walks.",
    };
    const summary = table[month] ?? "Pleasant travel window; check local events.";
    return { ok: true, output: `${city} (${month}): ${summary}` };
  },
};

const build_itinerary = {
  name: "build_itinerary",
  description: "Draft a 3-day outline from destination JSON.",
  parameters: { focus: { type: "string", description: "culture|food|nature", required: true } },
  execute(args) {
    const focus = String(args.focus ?? "culture");
    const days = [
      `Day 1 — Arrival & ${focus}: neighborhood walk, early night for jet lag.`,
      "Day 2 — Signature sights: one marquee site AM, local lunch, slow afternoon.",
      "Day 3 — Buffer day: rain backup museum/café, souvenir street, departure prep.",
    ];
    return { ok: true, output: days.join("\n") };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [search_destinations, weather_window, build_itinerary]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Find Kyoto info, check April weather, sketch a culture-focused itinerary.</thought>",
        '<tool_call>{"name":"search_destinations","arguments":{"query":"kyoto"}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) return '<tool_call>{"name":"weather_window","arguments":{"city":"Kyoto","month":"Apr"}}</tool_call>';
    if (n === 2) return '<tool_call>{"name":"build_itinerary","arguments":{"focus":"culture"}}</tool_call>';
    return `<final_answer>Travel brief (demo): Kyoto in April — hanami season, 10–20°C, expect crowds at Fushimi Inari and Arashiyama. Suggested flow: Day 1 Gion/evening stroll; Day 2 Fushimi Inari + tea; Day 3 Arashiyama + buffer. Swap mock tools for live flights/hotels APIs and OpenAICompatibleProvider for real personalization.</final_answer>`;
  },
};

const agent = new TinyAgent(provider, { tools: tools() });
agent.on((e) => {
  if (e.type === "thought") console.log("💭", e.text);
  if (e.type === "tool_call") console.log("🔧", e.name, e.args);
  if (e.type === "tool_result") console.log("   →", String(e.result.output).slice(0, 120));
  if (e.type === "answer") console.log("\n✅", e.text);
});

const task = "Plan a 3-day culture trip to Kyoto in April for two travelers.";
console.log("Task:", task);
console.log("\n---\n", await agent.run(task));