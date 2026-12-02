/**
 * SQL explainer — parse → plan → plain-English explanation (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const SAMPLE = "SELECT u.name, COUNT(*) AS orders FROM users u JOIN orders o ON o.user_id = u.id GROUP BY u.name HAVING COUNT(*) > 3;";

const parse_sql = {
  name: "parse_sql",
  description: "Extract clauses from a SQL string.",
  parameters: { sql: { type: "string", description: "SQL query", required: true } },
  execute(args) {
    const sql = String(args.sql ?? SAMPLE);
    return {
      ok: true,
      output: JSON.stringify({
        select: ["u.name", "COUNT(*) AS orders"],
        from: "users u",
        join: "orders o ON o.user_id = u.id",
        groupBy: ["u.name"],
        having: "COUNT(*) > 3",
        sql,
      }),
    };
  },
};

const estimate_plan = {
  name: "estimate_plan",
  description: "Rough execution plan notes.",
  parameters: { hint: { type: "string", description: "focus", required: false } },
  execute() {
    return {
      ok: true,
      output: "Hash join users↔orders → aggregate by name → filter groups with count>3. Index tip: orders(user_id).",
    };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [parse_sql, estimate_plan]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Parse the SQL, then sketch a plan before explaining.</thought>",
        `<tool_call>{"name":"parse_sql","arguments":{"sql":${JSON.stringify(SAMPLE)}}}</tool_call>`,
      ].join("\n");
    }
    if (n === 1) {
      return '<tool_call>{"name":"estimate_plan","arguments":{"hint":"join+aggregate"}}</tool_call>';
    }
    return [
      "<final_answer>",
      "This query lists users who placed **more than three orders**, with their order counts.",
      "",
      "1. Join each user to their orders.",
      "2. Group by user name and count rows.",
      "3. Keep only groups where the count is > 3.",
      "",
      "Performance: ensure an index on `orders.user_id` so the join stays cheap.",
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
await agent.run("Explain this SQL like I'm a junior engineer.");
