/** Lesson 05: draft → critique → revise (three mock hats) */

function hat(role, input) {
  if (role === "drafter") return "Paris is the capital of France and also of Texas.";
  if (role === "critic") return "Texas claim is false; be precise about country.";
  return "Paris is the capital of France.";
}

const q = "What is the capital of France?";
const draft = hat("drafter", q);
const critique = hat("critic", draft);
const final = hat("reviser", { draft, critique });

console.log("Question:", q);
console.log("\n1 Draft:\n", draft);
console.log("\n2 Critique:\n", critique);
console.log("\n3 Final:\n", final);
console.log("\n(core: runReflectAgent uses three TinyAgent runs)");
