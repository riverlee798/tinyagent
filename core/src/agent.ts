/**
 * TinyAgent — a teachable ReAct loop in one file.
 * Protocol: model emits <thought>, <tool_call>{json}</tool_call>, or <final_answer>.
 */

import type { AgentConfig, AgentEvent, AgentMessage, LLMProvider, ToolResult } from "./types.js";
import { ToolRegistry, createDefaultRegistry } from "./tools.js";
import { MessageMemory } from "./memory.js";

export type AgentListener = (event: AgentEvent) => void;

const DEFAULT_SYSTEM = `You are a helpful agent with tools.
Respond using this format (one step at a time):
<thought>brief reasoning</thought>
<tool_call>{"name":"TOOL_NAME","arguments":{...}}</tool_call>
When done:
<final_answer>user-facing answer</final_answer>

Available tools:
`;

function parseModelOutput(text: string): {
  thought?: string;
  toolCall?: { name: string; arguments: Record<string, unknown> };
  finalAnswer?: string;
} {
  const thought = text.match(/<thought>([\s\S]*?)<\/thought>/i)?.[1]?.trim();
  const finalAnswer = text.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)?.[1]?.trim();
  const toolBlock = text.match(/<tool_call>([\s\S]*?)<\/tool_call>/i)?.[1]?.trim();
  let toolCall: { name: string; arguments: Record<string, unknown> } | undefined;
  if (toolBlock) {
    try {
      const j = JSON.parse(toolBlock) as { name?: string; arguments?: Record<string, unknown> };
      if (j.name) toolCall = { name: j.name, arguments: j.arguments ?? {} };
    } catch { /* retry next step */ }
  }
  if (!toolCall && !finalAnswer) {
    const jsonMatch = text.match(/\{[\s\S]*"name"\s*:\s*"[^"]+"/);
    if (jsonMatch) {
      try {
        const j = JSON.parse(jsonMatch[0]) as { name: string; arguments?: Record<string, unknown> };
        toolCall = { name: j.name, arguments: j.arguments ?? {} };
      } catch { /* ignore */ }
    }
  }
  return { thought, toolCall, finalAnswer };
}

export class TinyAgent {
  private llm: LLMProvider;
  private tools: ToolRegistry;
  private memory: MessageMemory;
  private config: Required<Pick<AgentConfig, "maxSteps">> & AgentConfig;
  private listeners: AgentListener[] = [];

  constructor(
    llm: LLMProvider,
    opts: { tools?: ToolRegistry; memory?: MessageMemory; config?: AgentConfig } = {},
  ) {
    this.llm = llm;
    this.tools = opts.tools ?? createDefaultRegistry();
    this.memory = opts.memory ?? new MessageMemory();
    this.config = { maxSteps: opts.config?.maxSteps ?? 8, ...opts.config };
  }

  on(listener: AgentListener): () => void {
    this.listeners.push(listener);
    return () => { this.listeners = this.listeners.filter((l) => l !== listener); };
  }

  private emit(event: AgentEvent): void {
    for (const l of this.listeners) l(event);
  }

  async run(userText: string): Promise<string> {
    this.memory.add({ role: "user", content: userText });
    const system = (this.config.system ?? DEFAULT_SYSTEM) + this.tools.describeForPrompt();
    const max = this.config.maxSteps ?? 8;

    for (let step = 1; step <= max; step++) {
      this.emit({ type: "step", n: step, max });
      const messages: AgentMessage[] = [{ role: "system", content: system }, ...this.memory.getAll()];

      let raw: string;
      try {
        raw = await this.llm.complete(messages);
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        this.emit({ type: "error", message });
        throw e;
      }

      this.memory.add({ role: "assistant", content: raw });
      const parsed = parseModelOutput(raw);

      if (parsed.thought) this.emit({ type: "thought", text: parsed.thought });
      if (parsed.finalAnswer) {
        this.emit({ type: "answer", text: parsed.finalAnswer });
        return parsed.finalAnswer;
      }

      if (parsed.toolCall) {
        const { name, arguments: args } = parsed.toolCall;
        this.emit({ type: "tool_call", name, args });
        const result: ToolResult =
          name === "final_answer" ? { ok: true, output: String(args.text ?? "") } : await this.tools.run(name, args);
        this.emit({ type: "tool_result", name, result });
        this.memory.add({ role: "tool", name, content: result.output });
        if (name === "final_answer" && result.ok) {
          this.emit({ type: "answer", text: result.output });
          return result.output;
        }
        continue;
      }

      this.memory.add({ role: "user", content: "Please use <tool_call> or <final_answer> as instructed." });
    }

    const msg = `Stopped after ${max} steps without <final_answer>.`;
    this.emit({ type: "error", message: msg });
    return msg;
  }
}
