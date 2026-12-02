/** Lesson 09: computer use — mock screenshot descriptions */

let screen = { scene: "Desktop with Notepad window open; blinking cursor in empty doc." };
const actions = {
  screenshot: () => screen.scene,
  type: ({ text }) => { screen.scene += ` Typed: "${text}".`; return "ok"; },
  click: ({ target }) => { screen.scene += ` Clicked ${target}.`; return "ok"; },
};

function decide(step) {
  if (step === 0) return { thought: "See desktop; need to type.", action: "screenshot" };
  if (step === 1) return { thought: "Click notepad", action: "click", args: { target: "Notepad" } };
  if (step === 2) return { thought: "Enter greeting", action: "type", args: { text: "Hello" } };
  return { thought: "Done", action: "screenshot" };
}

for (let s = 0; s < 4; s++) {
  const plan = decide(s);
  console.log(`\nStep ${s + 1} — ${plan.thought}`);
  if (plan.action === "screenshot") console.log("Vision:", actions.screenshot());
  else console.log("Act:", plan.action, actions[plan.action](plan.args ?? {}));
}
console.log("\nReal stack: capture pixels → VLM describes → emit click/type with coordinates.");
