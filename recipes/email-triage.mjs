/**
 * Email triage — inbox mock → classify → draft reply (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const INBOX = [
  {
    id: "m1",
    from: "finance@vendor.io",
    subject: "Invoice #8842 due tomorrow",
    preview: "Please approve payment for $12,400 by EOD Dec 4.",
  },
  {
    id: "m2",
    from: "newsletter@tools.dev",
    subject: "Weekly digest — 12 new MCP servers",
    preview: "Skim our roundup of community MCP launches.",
  },
  {
    id: "m3",
    from: "alex@customer.co",
    subject: "Re: API outage last night",
    preview: "We're still seeing 503s on /v2/jobs — can you confirm a fix ETA?",
  },
];

const fetch_inbox = {
  name: "fetch_inbox",
  description: "Return unread messages from mock Gmail.",
  parameters: { limit: { type: "number", description: "Max messages", required: false } },
  execute(args) {
    const limit = Math.min(Number(args.limit ?? 5), INBOX.length);
    return { ok: true, output: JSON.stringify(INBOX.slice(0, limit)) };
  },
};

const classify_message = {
  name: "classify_message",
  description: "Tier each message: action_required | meeting_info | info_only | skip.",
  parameters: {
    message_id: { type: "string", description: "Message id", required: true },
  },
  execute(args) {
    const id = String(args.message_id ?? "");
    const tiers = {
      m1: { tier: "action_required", reason: "Payment approval deadline" },
      m2: { tier: "info_only", reason: "Newsletter — no reply needed" },
      m3: { tier: "action_required", reason: "Active customer incident" },
    };
    const hit = tiers[id] ?? { tier: "skip", reason: "Unknown message" };
    return { ok: true, output: JSON.stringify({ id, ...hit }) };
  },
};

const draft_reply = {
  name: "draft_reply",
  description: "Draft a short reply for the highest-priority thread.",
  parameters: {
    tone: { type: "string", description: "professional|warm", required: true },
  },
  execute() {
    return {
      ok: true,
      output:
        "Hi Alex — thanks for flagging the 503s on /v2/jobs. Engineering deployed a hotfix at 06:10 UTC; error rate is back under 0.1%. I'll monitor for another hour and send a RCA summary by 17:00 your time.",
    };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [fetch_inbox, classify_message, draft_reply]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Pull inbox, classify urgent threads, draft one reply.</thought>",
        '<tool_call>{"name":"fetch_inbox","arguments":{"limit":3}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) {
      return '<tool_call>{"name":"classify_message","arguments":{"message_id":"m3"}}</tool_call>';
    }
    if (n === 2) {
      return '<tool_call>{"name":"draft_reply","arguments":{"tone":"professional"}}</tool_call>';
    }
    return [
      "<final_answer>",
      "Triage summary (demo):",
      "- **m1** — action_required (invoice due tomorrow); route to finance.",
      "- **m2** — info_only (newsletter); archive.",
      "- **m3** — action_required (customer outage); **reply drafted** with fix ETA + RCA promise.",
      "",
      "Swap `fetch_inbox` for Gmail/Graph API and use `OpenAICompatibleProvider` for tone matching.",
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
await agent.run("Triage my unread mail and draft a reply to the most urgent customer thread.");