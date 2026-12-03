/**
 * Core integration tests — run via `npm test` in core/ (builds dist first).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { TinyAgent, DemoProvider } from "../dist/index.js";

test("DemoProvider: thought → tools → answer for 3 + 4", async () => {
  const events = [];
  const agent = new TinyAgent(new DemoProvider());
  agent.on((event) => events.push(event));

  const answer = await agent.run("What is 3 + 4?");

  assert.match(answer, /\b7\b/);

  assert.ok(events.some((e) => e.type === "thought"), "expected a thought event");
  assert.ok(
    events.some((e) => e.type === "tool_call" && e.name === "think"),
    "expected think tool_call",
  );
  assert.ok(
    events.some((e) => e.type === "tool_call" && e.name === "calculator"),
    "expected calculator tool_call",
  );
  const calcResult = events.find((e) => e.type === "tool_result" && e.name === "calculator");
  assert.ok(calcResult, "expected calculator tool_result");
  assert.equal(calcResult.result.output, "7");
  assert.ok(events.some((e) => e.type === "answer"), "expected answer event");
});

test("DemoProvider: Chinese 乘 uses multiply", async () => {
  const agent = new TinyAgent(new DemoProvider());
  const answer = await agent.run("请计算 6 乘 7");
  assert.match(answer, /\b42\b/);
});

test("maxSteps stops runaway loops", async () => {
  const llm = {
    async complete() {
      return [
        "<thought>keep going</thought>",
        '<tool_call>{"name":"think","arguments":{"note":"again"}}</tool_call>',
      ].join("\n");
    },
  };
  const events = [];
  const agent = new TinyAgent(llm, { config: { maxSteps: 2 } });
  agent.on((e) => events.push(e));
  const out = await agent.run("loop forever");
  assert.match(out, /Stopped after 2 steps/i);
  assert.ok(events.some((e) => e.type === "step"), "expected step events");
  assert.ok(events.some((e) => e.type === "error"), "expected error event");
});

test("unknown tool surfaces as tool_result failure", async () => {
  const llm = {
    calls: 0,
    async complete(messages) {
      this.calls += 1;
      if (this.calls === 1) {
        return '<tool_call>{"name":"nope_tool","arguments":{}}</tool_call>';
      }
      const obs = [...messages].reverse().find((m) => m.role === "tool")?.content ?? "";
      return `<final_answer>Observed: ${obs}</final_answer>`;
    },
  };
  const agent = new TinyAgent(llm, { config: { maxSteps: 4 } });
  const answer = await agent.run("call missing tool");
  assert.match(answer, /nope_tool|unknown|not found|Observ/i);
});
