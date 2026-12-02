/**
 * Tool registry + small, safe builtins every tutorial agent needs.
 */

import type { Tool, ToolResult } from "./types.js";

/** Safe-ish math: digits and + - * / ( ) . whitespace only. */
function safeEvalExpression(raw: string): number {
  const expr = raw.trim();
  if (!/^[\d\s+\-*/().]+$/.test(expr)) throw new Error("Only basic arithmetic allowed");
  const fn = new Function(`"use strict"; return (${expr});`);
  const n = fn();
  if (typeof n !== "number" || !Number.isFinite(n)) throw new Error("Expression did not yield a finite number");
  return n;
}

const calculator: Tool = {
  name: "calculator",
  description: "Evaluate a basic arithmetic expression (e.g. (2+3)*4).",
  parameters: {
    expression: { type: "string", description: "Arithmetic expression", required: true },
  },
  execute(args) {
    try {
      const v = safeEvalExpression(String(args.expression ?? ""));
      return { ok: true, output: String(v), data: v };
    } catch (e) {
      return { ok: false, output: e instanceof Error ? e.message : String(e) };
    }
  },
};

const time_now: Tool = {
  name: "time_now",
  description: "Current UTC time in ISO 8601.",
  parameters: {},
  execute() {
    const t = new Date().toISOString();
    return { ok: true, output: t, data: t };
  },
};

/** GET only, http/https, blocks obvious private hosts. */
const http_get: Tool = {
  name: "http_get",
  description: "Fetch a public URL (GET). Returns body text, truncated to 8k chars.",
  parameters: {
    url: { type: "string", description: "https://…", required: true },
  },
  async execute(args) {
    const url = String(args.url ?? "");
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return { ok: false, output: "Invalid URL" };
    }
    if (!["http:", "https:"].includes(u.protocol)) return { ok: false, output: "Only http(s) allowed" };
    const host = u.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local") || /^127\.|^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(host))
      return { ok: false, output: "Private/local hosts blocked" };
    try {
      const res = await fetch(url, { method: "GET", redirect: "follow" });
      const text = (await res.text()).slice(0, 8192);
      return { ok: res.ok, output: `status ${res.status}\n${text}` };
    } catch (e) {
      return { ok: false, output: e instanceof Error ? e.message : String(e) };
    }
  },
};

const think: Tool = {
  name: "think",
  description: "Write a short private note (not shown to user until you answer).",
  parameters: {
    note: { type: "string", description: "Your reasoning scratchpad", required: true },
  },
  execute(args) {
    return { ok: true, output: String(args.note ?? "") };
  },
};

const final_answer: Tool = {
  name: "final_answer",
  description: "Return the final user-facing answer and stop.",
  parameters: {
    text: { type: "string", description: "Answer for the user", required: true },
  },
  execute(args) {
    return { ok: true, output: String(args.text ?? "") };
  },
};

export class ToolRegistry {
  private tools = new Map<string, Tool>();

  register(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  get(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  list(): Tool[] {
    return [...this.tools.values()];
  }

  describeForPrompt(): string {
    return this.list()
      .map((t) => `- ${t.name}: ${t.description}`)
      .join("\n");
  }

  async run(name: string, args: Record<string, unknown>): Promise<ToolResult> {
    const tool = this.tools.get(name);
    if (!tool) return { ok: false, output: `Unknown tool: ${name}` };
    return await tool.execute(args);
  }
}

export function createDefaultRegistry(): ToolRegistry {
  const r = new ToolRegistry();
  for (const t of [calculator, time_now, http_get, think, final_answer]) r.register(t);
  return r;
}
