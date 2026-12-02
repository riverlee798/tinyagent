/**
 * Core types for @tinyagent/core.
 * Everything an agent needs: messages, tools, events, config.
 */

/** Chat roles — mirrors what LLMs expect. */
export type MessageRole = "system" | "user" | "assistant" | "tool";

/** One turn in the conversation (OpenAI-style). */
export interface AgentMessage {
  role: MessageRole;
  content: string;
  /** Set when role is "tool" — which tool produced this. */
  name?: string;
}

/** A callable capability the agent can invoke. */
export interface Tool {
  name: string;
  description: string;
  /** JSON-schema-like map of arg name → description (kept simple on purpose). */
  parameters: Record<string, { type: string; description: string; required?: boolean }>;
  execute: (args: Record<string, unknown>) => Promise<ToolResult> | ToolResult;
}

/** What comes back from a tool run. */
export interface ToolResult {
  ok: boolean;
  output: string;
  /** Optional machine-readable payload for logging. */
  data?: unknown;
}

/** Streaming hooks so UIs and playgrounds can show progress. */
export type AgentEvent =
  | { type: "thought"; text: string }
  | { type: "tool_call"; name: string; args: Record<string, unknown> }
  | { type: "tool_result"; name: string; result: ToolResult }
  | { type: "answer"; text: string }
  | { type: "error"; message: string }
  | { type: "step"; n: number; max: number };

/** How you wire up TinyAgent. */
export interface AgentConfig {
  /** System prompt prepended every run. */
  system?: string;
  /** Hard stop for the ReAct loop — prevents runaway loops. */
  maxSteps?: number;
  /** "json" or "xml" — both teach the same idea; JSON is default. */
  toolProtocol?: "json" | "xml";
}

/** Minimal LLM surface — swap providers without touching the agent. */
export interface LLMProvider {
  complete(messages: AgentMessage[]): Promise<string>;
}
