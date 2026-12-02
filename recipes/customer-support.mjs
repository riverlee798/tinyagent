/**
 * Customer support — order lookup → policy → empathetic reply (no API keys).
 */
import { TinyAgent, ToolRegistry } from "../core/dist/index.js";

const ORDERS = {
  A8821: { status: "shipped", eta: "2026-12-05", item: "Wireless Earbuds", tier: "standard" },
  A8822: { status: "delayed", eta: "2026-12-12", item: "Desk Lamp", tier: "express" },
};

const lookup_order = {
  name: "lookup_order",
  description: "Fetch order by id from mock CRM.",
  parameters: { order_id: { type: "string", description: "Order id", required: true } },
  execute(args) {
    const id = String(args.order_id ?? "").toUpperCase();
    const o = ORDERS[id];
    if (!o) return { ok: false, output: `No order ${id}` };
    return { ok: true, output: JSON.stringify({ id, ...o }) };
  },
};

const policy_check = {
  name: "policy_check",
  description: "Return compensation policy for delays.",
  parameters: { tier: { type: "string", description: "Shipping tier", required: true } },
  execute(args) {
    const tier = String(args.tier ?? "standard");
    if (tier === "express") {
      return { ok: true, output: "Express delay → offer $15 credit or upgrade to overnight reship." };
    }
    return { ok: true, output: "Standard delay → sincere apology + 10% off next order (max $20)." };
  },
};

const draft_reply = {
  name: "draft_reply",
  description: "Assemble customer email from facts JSON.",
  parameters: { tone: { type: "string", description: "friendly|formal", required: true } },
  execute() {
    return {
      ok: true,
      output:
        "Hi Alex — thanks for your patience. Your Desk Lamp order A8822 is running late; new ETA Dec 12. We've added a $15 credit to your account. Reply if you'd prefer a reship instead.",
    };
  },
};

function tools() {
  const r = new ToolRegistry();
  for (const t of [lookup_order, policy_check, draft_reply]) r.register(t);
  return r;
}

const provider = {
  async complete(messages) {
    const n = messages.filter((m) => m.role === "tool").length;
    if (n === 0) {
      return [
        "<thought>Verify order, check policy, draft empathetic reply.</thought>",
        '<tool_call>{"name":"lookup_order","arguments":{"order_id":"A8822"}}</tool_call>',
      ].join("\n");
    }
    if (n === 1) return '<tool_call>{"name":"policy_check","arguments":{"tier":"express"}}</tool_call>';
    if (n === 2) return '<tool_call>{"name":"draft_reply","arguments":{"tone":"friendly"}}</tool_call>';
    return `<final_answer>Support outcome (demo): Customer informed of delay on order A8822 (Desk Lamp), express SLA applied → $15 credit offered with updated ETA Dec 12. Replace mock CRM with your ticketing API and OpenAICompatibleProvider for live tone matching.</final_answer>`;
  },
};

const agent = new TinyAgent(provider, { tools: tools() });
agent.on((e) => {
  if (e.type === "tool_call") console.log("🔧", e.name);
  if (e.type === "answer") console.log("\n💬", e.text);
});

console.log(await agent.run("My express order A8822 is late — what can you do?"));