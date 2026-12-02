/**
 * ReAct pattern — Reason + Act — as a named export for tutorials.
 * Under the hood it is just TinyAgent with the default tool protocol.
 */

import type { AgentConfig, LLMProvider } from "../types.js";
import { TinyAgent } from "../agent.js";
import type { ToolRegistry } from "../tools.js";
import { createDefaultRegistry } from "../tools.js";

export interface ReActOptions {
  llm: LLMProvider;
  tools?: ToolRegistry;
  config?: AgentConfig;
}

/**
 * Create a ReAct agent: the model thinks, calls tools, observes results, repeats.
 */
export function createReActAgent(opts: ReActOptions): TinyAgent {
  return new TinyAgent(opts.llm, {
    tools: opts.tools ?? createDefaultRegistry(),
    config: {
      maxSteps: 8,
      ...opts.config,
      system: opts.config?.system ?? undefined,
    },
  });
}
