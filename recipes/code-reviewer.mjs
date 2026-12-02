/**
 * Code reviewer — lint mock → security pass → patch suggestions (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const SAMPLE = `export async function fetchUser(id) {
  const res = await fetch("https://api.example.com/users/" + id);
  const data = await res.json();
  return data.password; // oops
}`;

const read_snippet = {
  name: "read_snippet",
  description: "Load code under review.",
  parameters: { label: { type: "string", description: "Snippet id", required: true } },
  execute() {
    return { ok: true, output: SAMPLE };
  },
};

const check_style = {
  name: "check_style",
  description: "Run lightweight static checks (demo rules).",
  parameters: { code: { type: "string", description: "Source", required: true } },
  execute(args) {
    const raw = String(args.code ?? "");
    const code = raw === "snippet" ? SAMPLE : raw;
    const issues = [];
    if (code.includes("+ id")) issues.push("Prefer template literals or URL builder instead of string concat for URLs.");
    if (!code.includes("res.ok")) issues.push("Check response.ok before parsing JSON.");
    if (code.includes("password")) issues.push("Never return sensitive fields (password) to callers.");
    return { ok: true, output: issues.length ? issues.join("\n") : "No style issues (demo)." };
  },
};

const suggest_fix = {
  name: "suggest_fix",
  description: "Propose a minimal safe patch.",
  parameters: { code: { type: "string", description: "Source", required: true } },
  execute() {
    return {
      ok: true,
      output: [
        "1. Validate id (non-empty, alphanumeric).",
        "2. if (!res.ok) throw new Error(`HTTP ${res.status}`);",
        "3. Return only { id, name, email } — strip secrets server-side.",
      ].join("\n"),
    };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [read_snippet, check_style, suggest_fix]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Read the snippet, run checks, then suggest fixes.</thought>",
        '<tool_call>{"name":"read_snippet","arguments":{"label":"pr-42"}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) return '<tool_call>{"name":"check_style","arguments":{"code":"snippet"}}</tool_call>';
    if (n === 2) return '<tool_call>{"name":"suggest_fix","arguments":{"code":"snippet"}}</tool_call>';
    return `<final_answer>Code review (demo): Block merge until URL construction is safe, HTTP errors are handled, and password is removed from the response DTO. Apply the three suggested fixes; rerun tests. For production reviews, wire OpenAICompatibleProvider + your repo's real linter.</final_answer>`;
  },
};

const agent = new TinyAgent(provider, { tools: tools() });
agent.on((e) => {
  if (e.type === "thought") console.log("💭", e.text);
  if (e.type === "tool_call") console.log("🔧", e.name);
  if (e.type === "tool_result") console.log("   →", e.result.output.slice(0, 200));
  if (e.type === "answer") console.log("\n✅", e.text);
});

console.log("Reviewing PR #42 (mock fetchUser)…");
console.log(await agent.run("Review this API handler for security and style."));