/** Lesson 07: sandbox file write — paths confined to ./sandbox */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SANDBOX = path.join(__dirname, "sandbox");

function safePath(rel) {
  const full = path.resolve(SANDBOX, rel);
  if (!full.startsWith(SANDBOX)) throw new Error("Path escapes sandbox");
  return full;
}

const tools = {
  write_file: ({ path: rel, content }) => {
    const p = safePath(rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content, "utf8");
    return `wrote ${rel} (${content.length} bytes)`;
  },
  read_file: ({ path: rel }) => fs.readFileSync(safePath(rel), "utf8"),
};

function mock(step) {
  if (step === 0) return '<tool_call>{"name":"write_file","arguments":{"path":"hello.txt","content":"Hello from coding agent!\\n"}}</tool_call>';
  return '<final_answer>Created hello.txt in sandbox.</final_answer>';
}

let step = 0;
const raw = mock(step);
const call = JSON.parse(raw.match(/<tool_call>([\s\S]*?)<\/tool_call>/)[1]);
console.log(tools[call.name](call.arguments));
console.log("read back:", tools.read_file({ path: "hello.txt" }));
console.log(parseFinal(mock(1)));

function parseFinal(t) {
  return t.match(/<final_answer>([\s\S]*?)<\/final_answer>/i)[1].trim();
}
