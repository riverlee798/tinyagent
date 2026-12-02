/**
 * Git commit message helper — diff → summarize → conventional commit (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const read_diff = {
  name: "read_diff",
  description: "Return a mock git diff for the working tree.",
  parameters: {},
  execute() {
    return {
      ok: true,
      output: [
        "diff --git a/core/src/llm.ts b/core/src/llm.ts",
        "+ support Chinese operators 乘/减/除 in DemoProvider",
        "diff --git a/cli/bin.mjs b/cli/bin.mjs",
        "+ zero-dep CLI entry for npx tinyagent",
      ].join("\n"),
    };
  },
};

const classify_change = {
  name: "classify_change",
  description: "Pick a conventional-commit type for the diff.",
  parameters: { summary: { type: "string", description: "one-line summary", required: true } },
  execute(args) {
    const s = String(args.summary ?? "").toLowerCase();
    const type = /fix|bug/.test(s) ? "fix" : /doc|readme/.test(s) ? "docs" : "feat";
    return { ok: true, output: JSON.stringify({ type, scope: "agent" }) };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [read_diff, classify_change]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Read the diff first, then classify and draft a commit message.</thought>",
        '<tool_call>{"name":"read_diff","arguments":{}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) {
      return '<tool_call>{"name":"classify_change","arguments":{"summary":"bilingual demo ops and CLI"}}</tool_call>';
    }
    return [
      "<final_answer>",
      "feat(agent): support bilingual DemoProvider ops and zero-dep CLI",
      "",
      "- Recognize 乘/减/除 in demo math prompts",
      "- Add cli/bin.mjs for local / future npx runs",
      "</final_answer>",
    ].join("\n");
  },
};

const agent = new TinyAgent(provider, { tools: tools(), config: { maxSteps: 6 } });
agent.on((e) => {
  if (e.type === "thought") console.log("💭", e.text);
  if (e.type === "tool_call") console.log("🔧", e.name, e.args);
  if (e.type === "tool_result") console.log("   →", e.result.output.slice(0, 120));
  if (e.type === "answer") console.log("\n✅\n" + e.text);
});
await agent.run("Write a conventional commit message for my staged changes.");
