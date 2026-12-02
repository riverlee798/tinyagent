/**
 * Reflect pattern — draft an answer, critique it, then revise once.
 * Keeps code obvious: three TinyAgent runs with different system hats.
 */

import type { LLMProvider } from "../types.js";
import { TinyAgent } from "../agent.js";

export interface ReflectResult {
  draft: string;
  critique: string;
  final: string;
}

export async function runReflectAgent(llm: LLMProvider, question: string): Promise<ReflectResult> {
  const drafter = new TinyAgent(llm, {
    config: {
      maxSteps: 4,
      system:
        "You answer the user. Use tools if needed. End with <final_answer> only — no fluff.",
    },
  });

  const critic = new TinyAgent(llm, {
    config: {
      maxSteps: 3,
      system:
        "You critique drafts for accuracy and clarity. List concrete fixes. End with <final_answer>.",
    },
  });

  const reviser = new TinyAgent(llm, {
    config: {
      maxSteps: 4,
      system: "You improve the draft using the critique. End with <final_answer>.",
    },
  });

  const draft = await drafter.run(question);
  const critique = await critic.run(`Question: ${question}\n\nDraft:\n${draft}`);
  const final = await reviser.run(`Question: ${question}\n\nDraft:\n${draft}\n\nCritique:\n${critique}`);

  return { draft, critique, final };
}
