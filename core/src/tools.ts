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

/** Block private, link-local, and metadata-style hosts (IPv4 + IPv6). */
function isBlockedHttpHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (host === "localhost" || host === "0.0.0.0") return true;
  if (host.endsWith(".local") || host.endsWith(".internal")) return true;
  if (/^127\.|^10\.|^192\.168\.|^169\.254\.|^0\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  if (host === "::1" || host.startsWith("fe80:") || host.startsWith("fc00:") || host.startsWith("fd00:")) return true;
  if (host.startsWith("::ffff:")) {
    const tail = host.slice(7);
    if (/^\d+\.\d+\.\d+\.\d+$/.test(tail)) return isBlockedHttpHost(tail);
    const parts = tail.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i);
    if (parts) {
      const hi = parseInt(parts[1], 16);
      const lo = parseInt(parts[2], 16);
      const dotted = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
      return isBlockedHttpHost(dotted);
    }
    return true;
  }
  return false;
}

/** GET only, http/https, blocks obvious private hosts (not a full SSRF firewall). */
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
    if (isBlockedHttpHost(u.hostname)) return { ok: false, output: "Private/local hosts blocked" };
    try {
      const res = await fetch(url, {
        method: "GET",
        redirect: "error",
        signal: AbortSignal.timeout(30_000),
      });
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
