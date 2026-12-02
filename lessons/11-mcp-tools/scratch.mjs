/** Lesson 11: MCP-style tool host — list_tools + call_tool (mock, no network) */

const CATALOG = [
  {
    name: "weather_lookup",
    description: "City name → short forecast string",
    inputSchema: { type: "object", properties: { city: { type: "string" } }, required: ["city"] },
    execute: ({ city }) => `${city}: sunny, 22°C (mock)`,
  },
  {
    name: "echo",
    description: "Returns the message you send (debug)",
    inputSchema: { type: "object", properties: { message: { type: "string" } }, required: ["message"] },
    execute: ({ message }) => String(message ?? ""),
  },
];

function list_tools() {
  return CATALOG.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }));
}

function call_tool(name, args = {}) {
  const tool = CATALOG.find((t) => t.name === name);
  if (!tool) return { ok: false, error: `unknown tool: ${name}` };
  try {
    return { ok: true, content: tool.execute(args) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

function mockModel(turn) {
  if (turn === 0) {
    return [
      "<thought>User wants Tokyo weather — use the MCP catalog.</thought>",
      "<thought>list_tools() → pick weather_lookup.</thought>",
      '<tool_call>{"name":"mcp_call","arguments":{"tool":"weather_lookup","args":{"city":"Tokyo"}}}</tool_call>',
    ].join("\n");
  }
  return "<final_answer>Tokyo looks sunny at 22°C (from mock MCP weather_lookup).</final_answer>";
}

function parseToolCall(text) {
  const block = text.match(/<tool_call>([\s\S]*?)<\/tool_call>/i)?.[1]?.trim();
  if (!block) return null;
  const j = JSON.parse(block);
  if (j.name !== "mcp_call") return j;
  return { bridge: "mcp", tool: j.arguments?.tool, args: j.arguments?.args ?? {} };
}

console.log("=== MCP host (scratch) ===\n");
console.log("list_tools():");
for (const t of list_tools()) {
  console.log(`  • ${t.name} — ${t.description}`);
}
console.log("");

const memory = [{ role: "user", content: "What's the weather in Tokyo?" }];
for (let step = 1; step <= 3; step++) {
  const raw = mockModel(step - 1);
  memory.push({ role: "assistant", content: raw });

  const thought = raw.match(/<thought>([\s\S]*?)<\/thought>/gi);
  thought?.forEach((line) => console.log("💭", line.replace(/<\/?thought>/gi, "").trim()));

  const final = raw.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)?.[1]?.trim();
  if (final) {
    console.log(`\n✅ ${final}\n`);
    process.exit(0);
  }

  const call = parseToolCall(raw);
  if (call?.bridge === "mcp") {
    console.log(`🔌 mcp.call_tool(${call.tool}, ${JSON.stringify(call.args)})`);
    const result = call_tool(call.tool, call.args);
    console.log(`   →`, result.ok ? result.content : result.error);
    memory.push({ role: "tool", content: JSON.stringify(result) });
  }
}

console.error("No final_answer");
process.exit(1);