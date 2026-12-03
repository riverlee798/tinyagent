/**
 * Changelog helper — commits → classify → Keep a Changelog section (no API keys).
 * Standalone recipe; CI/docs call `node recipes/changelog.mjs`.
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const list_commits = {
  name: "list_commits",
  description: "Return mock conventional commits since the last tag.",
  parameters: {},
  execute() {
    return {
      ok: true,
      output: JSON.stringify([
        { hash: "a83161e", subject: "feat(lessons): add Lesson 13 eval harness" },
        { hash: "b5c645d", subject: "feat(playground): share recorded traces via ?replay=" },
        { hash: "71ae83f", subject: "feat(python): eval harness twin" },
        { hash: "24749b2", subject: "docs(faq): document playground replay shares" },
      ]),
    };
  },
};

const group_by_type = {
  name: "group_by_type",
  description: "Bucket conventional commits into changelog sections.",
  parameters: {
    commits_json: { type: "string", description: "JSON array of commits", required: true },
  },
  execute(args) {
    const rows = JSON.parse(String(args.commits_json ?? "[]"));
    const buckets = { Added: [], Changed: [], Fixed: [], Docs: [] };
    for (const row of rows) {
      const s = String(row.subject ?? "");
      if (/^feat/.test(s)) buckets.Added.push(s.replace(/^feat(\([^)]*\))?:\s*/i, ""));
      else if (/^fix/.test(s)) buckets.Fixed.push(s.replace(/^fix(\([^)]*\))?:\s*/i, ""));
      else if (/^docs/.test(s)) buckets.Docs.push(s.replace(/^docs(\([^)]*\))?:\s*/i, ""));
      else buckets.Changed.push(s);
    }
    return { ok: true, output: JSON.stringify(buckets) };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [list_commits, group_by_type]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Pull commits since last tag, then bucket them for Keep a Changelog.</thought>",
        '<tool_call>{"name":"list_commits","arguments":{}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) {
      const raw = [...messages].reverse().find((m) => m.role === "tool")?.content ?? "[]";
      const escaped = JSON.stringify(raw);
      return `<tool_call>{"name":"group_by_type","arguments":{"commits_json":${escaped}}}</tool_call>`;
    }
    return [
      "<final_answer>",
      "## [Unreleased]",
      "",
      "### Added",
      "- Lesson 13 eval harness",
      "- Playground recorded-trace shares via `?replay=`",
      "- Python eval harness twin",
      "",
      "### Docs",
      "- FAQ entry for playground replay shares",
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
await agent.run("Draft a Keep a Changelog section for commits since the last release.");
