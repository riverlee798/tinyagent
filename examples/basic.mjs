/**
 * Zero-config demo: build core first (`cd core && npm run build`).
 */
import { TinyAgent, DemoProvider } from "../core/dist/index.js";

const agent = new TinyAgent(new DemoProvider());

agent.on((event) => {
  const { type } = event;
  if (type === "thought") console.log("\n💭", event.text);
  if (type === "tool_call") console.log("🔧", event.name, event.args);
  if (type === "tool_result") console.log("   →", event.result.output.slice(0, 120));
  if (type === "answer") console.log("\n✅", event.text);
  if (type === "error") console.error("❌", event.message);
});

const question = "What is 12 plus 8?";
console.log("Question:", question);
const answer = await agent.run(question);
console.log("\n--- done ---\n", answer);
