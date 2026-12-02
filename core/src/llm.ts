/**
 * LLM adapters: real APIs + DemoProvider for offline / zero-key demos.
 */

import type { AgentMessage, LLMProvider } from "./types.js";

export type { LLMProvider } from "./types.js";

/** Read env without @types/node — keeps deps at zero. */
function env(name: string, fallback = ""): string {
  const p = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return p?.env?.[name] ?? fallback;
}

/** Options for any OpenAI-compatible HTTP API (OpenAI, DeepSeek, Ollama, etc.). */
export interface OpenAICompatibleOptions {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  /** Extra headers (e.g. Azure, custom gateways). */
  headers?: Record<string, string>;
}

/**
 * One fetch call — no SDK. Works anywhere `fetch` exists (Node 18+, browsers).
 */
export class OpenAICompatibleProvider implements LLMProvider {
  private apiKey: string;
  private baseUrl: string;
  private model: string;
  private headers: Record<string, string>;

  constructor(opts: OpenAICompatibleOptions = {}) {
    this.apiKey = opts.apiKey ?? env("OPENAI_API_KEY") ?? "";
    this.baseUrl = (opts.baseUrl ?? env("OPENAI_BASE_URL") ?? "https://api.openai.com/v1").replace(/\/$/, "");
    this.model = opts.model ?? env("OPENAI_MODEL") ?? "gpt-4o-mini";
    this.headers = { "Content-Type": "application/json", ...opts.headers };
    if (this.apiKey) this.headers.Authorization = `Bearer ${this.apiKey}`;
  }

  async complete(messages: AgentMessage[]): Promise<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        model: this.model,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
          ...(m.name ? { name: m.name } : {}),
        })),
        temperature: 0.2,
      }),
    });
    const body = await res.text();
    if (!res.ok) throw new Error(`LLM HTTP ${res.status}: ${body.slice(0, 300)}`);
    const json = JSON.parse(body) as { choices?: { message?: { content?: string } }[] };
    return json.choices?.[0]?.message?.content?.trim() ?? "";
  }
}

/**
 * Deterministic "LLM" for README demos and the playground without API keys.
 * Simulates: think → calculator → final_answer for typical math questions.
 */
function demoOp(text: string): "*" | "/" | "-" | "+" {
  if (/multiply|times|乘|\*/i.test(text)) return "*";
  if (/divide|除|\//i.test(text)) return "/";
  if (/minus|subtract|减/i.test(text) || /\d\s*-\s*\d/.test(text)) return "-";
  return "+";
}

export class DemoProvider implements LLMProvider {
  async complete(messages: AgentMessage[]): Promise<string> {
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
    const nums = lastUser.match(/\d+(\.\d+)?/g)?.map(Number) ?? [12, 8];
    const a = nums[0] ?? 12;
    const b = nums[1] ?? 8;
    const op = demoOp(lastUser);
    const expr = op === "*" ? `${a} * ${b}` : op === "/" ? `${a} / ${b}` : op === "-" ? `${a} - ${b}` : `${a} + ${b}`;

    const toolMsgs = messages.filter((m) => m.role === "tool").length;

    if (toolMsgs === 0) {
      return [
        `<thought>I'll break down the question, then compute.</thought>`,
        `<tool_call>{"name":"think","arguments":{"note":"User wants: ${lastUser.slice(0, 80)}"}}</tool_call>`,
      ].join("\n");
    }
    if (toolMsgs === 1) {
      return `<tool_call>{"name":"calculator","arguments":{"expression":"${expr}"}}</tool_call>`;
    }
    const demoResult = op === "*" ? a * b : op === "/" ? (b !== 0 ? a / b : NaN) : op === "-" ? a - b : a + b;
    return `<final_answer>Based on the calculation (${expr} = ${demoResult}): ${demoResult}. (DemoProvider — swap in OpenAICompatibleProvider for real reasoning.)</final_answer>`;
  }
}
