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
