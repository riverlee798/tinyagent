/**
 * Calendar triage — inbox events → priority → agenda draft (no API keys).
 * Callers: CI (`node recipes/calendar-triage.mjs`), recipes/README.md, README tables.
 * No existing calendar recipe. Mock events: {id,title,start:"HH:MM",durationMin,attendees}.
 * User: 今晚12点交付 / improve until Taipei midnight Dec 3.
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const list_events = {
  name: "list_events",
  description: "Return mock calendar events for today.",
  parameters: {},
  execute() {
    return {
      ok: true,
      output: JSON.stringify([
        { id: "e1", title: "1:1 with manager", start: "10:00", durationMin: 30, attendees: 2 },
        { id: "e2", title: "All-hands", start: "11:00", durationMin: 45, attendees: 120 },
        { id: "e3", title: "Focus block: tinyagent", start: "14:00", durationMin: 90, attendees: 1 },
        { id: "e4", title: "Optional: coffee chat", start: "16:30", durationMin: 25, attendees: 2 },
      ]),
    };
  },
};

const prioritize = {
  name: "prioritize",
  description: "Rank events by must-attend vs optional.",
  parameters: {
    events_json: { type: "string", description: "JSON event array", required: true },
  },
  execute(args) {
    const rows = JSON.parse(String(args.events_json ?? "[]"));
    const ranked = rows.map((e) => {
      const optional = /optional|coffee|social/i.test(String(e.title ?? ""));
      const focus = /focus|deep|write/i.test(String(e.title ?? ""));
      const priority = optional ? "low" : focus ? "protect" : "high";
      return { id: e.id, title: e.title, start: e.start, priority };
    });
    return { ok: true, output: JSON.stringify(ranked) };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [list_events, prioritize]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Load today's events, then prioritize before drafting an agenda.</thought>",
        '<tool_call>{"name":"list_events","arguments":{}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) {
      const raw = [...messages].reverse().find((m) => m.role === "tool")?.content ?? "[]";
      return `<tool_call>{"name":"prioritize","arguments":{"events_json":${JSON.stringify(raw)}}}</tool_call>`;
    }
    return [
      "<final_answer>",
      "## Today's triage",
      "",
      "- **Must attend:** 10:00 1:1 · 11:00 All-hands",
      "- **Protect:** 14:00 Focus block (do not book over)",
      "- **Optional / decline if overloaded:** 16:30 coffee chat",
      "",
      "Suggested prep: 5 bullets for the 1:1; skim all-hands agenda once.",
      "</final_answer>",
    ].join("\n");
  },
};

const agent = new TinyAgent(provider, { tools: tools(), config: { maxSteps: 6 } });
agent.on((e) => {
  if (e.type === "thought") console.log("💭", e.text);
  if (e.type === "tool_call") console.log("🔧", e.name, e.args);
  if (e.type === "tool_result") console.log("   →", e.result.output.slice(0, 140));
  if (e.type === "answer") console.log("\n✅\n" + e.text);
});
await agent.run("Triage my calendar for today and draft a short agenda.");
