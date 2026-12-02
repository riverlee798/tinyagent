/**
 * Multi-agent pattern — one coordinator delegates to a worker, then synthesizes.
 */

import type { LLMProvider } from "../types.js";
import { TinyAgent } from "../agent.js";

export interface MultiAgentResult {
  workerOutput: string;
  coordinatorOutput: string;
}

export async function runCoordinatorWorker(
  llm: LLMProvider,
  task: string,
): Promise<MultiAgentResult> {
  const worker = new TinyAgent(llm, {
    config: {
      maxSteps: 6,
      system:
        "You are a focused worker. Execute the subtask with tools if useful. <final_answer> with results only.",
    },
  });

  const coordinator = new TinyAgent(llm, {
    config: {
      maxSteps: 6,
      system:
        "You are a coordinator. Given worker output, produce the user-facing answer. <final_answer>.",
    },
  });

  const workerOutput = await worker.run(
    `Subtask: break down and solve this in detail:\n${task}`,
  );
  const coordinatorOutput = await coordinator.run(
    `Original task: ${task}\n\nWorker output:\n${workerOutput}\n\nSynthesize the final answer.`,
  );

  return { workerOutput, coordinatorOutput };
}
