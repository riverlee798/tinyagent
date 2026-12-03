/**
 * PR description helper — branch diff → risk notes → markdown body (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const read_branch_diff = {
  name: "read_branch_diff",
  description: "Return a mock PR diff summary for the current branch.",
  parameters: {},
  execute() {
    return {
      ok: true,
      output: JSON.stringify({
        branch: "feat/replay-share",
        files: [
          { path: "web/src/lib/runPlayground.ts", status: "modified", lines: "+48/-2" },
          { path: "web/src/components/Playground.tsx", status: "modified", lines: "+36/-8" },
          { path: "recipes/pr-description.mjs", status: "added", lines: "+70" },
        ],
        commits: [
          "feat(playground): share recorded traces via ?replay=",
          "chore(recipes): add PR description agent",
        ],
      }),
    };
  },
};

const assess_risk = {
  name: "assess_risk",
  description: "Flag likely blast radius for reviewers.",
  parameters: {
    summary: { type: "string", description: "one-line change summary", required: true },
  },
  execute(args) {
    const s = String(args.summary ?? "").toLowerCase();
    const risk =
      /auth|billing|migrat|schema/.test(s) ? "high" : /playground|docs|recipe/.test(s) ? "low" : "medium";
    return {
      ok: true,
      output: JSON.stringify({
        risk,
        checks: ["CI green", "manual playground smoke", "deep-link share"],
      }),
    };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [read_branch_diff, assess_risk]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Collect the branch diff, then assess risk before drafting the PR body.</thought>",
        '<tool_call>{"name":"read_branch_diff","arguments":{}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) {
      return '<tool_call>{"name":"assess_risk","arguments":{"summary":"playground replay share and PR recipe"}}</tool_call>';
    }
    return [
      "<final_answer>",
      "## Summary",
      "- Add shareable recorded-trace permalinks (`?replay=`) so demos travel without a re-run.",
      "- Ship a keyless PR-description recipe that mirrors the same ReAct protocol.",
      "",
      "## Test plan",
      "- [ ] `node recipes/pr-description.mjs`",
      "- [ ] Open playground, run a preset, copy share link with replay, open in a private window",
      "- [ ] Confirm CI + Pages deploy stay green",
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
await agent.run("Draft a pull request description for my current branch.");
