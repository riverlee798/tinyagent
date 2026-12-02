/**
 * Print physical line counts for core/src (TypeScript source).
 * Includes patterns/ — the loop and its small extensions live together.
 *
 * Usage: node scripts/count-lines.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const coreSrc = path.join(root, "core", "src");

function walk(dir) {
  /** @type {string[]} */
  const files = [];
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, name.name);
    if (name.isDirectory()) files.push(...walk(full));
    else if (name.isFile() && full.endsWith(".ts")) files.push(full);
  }
  return files.sort();
}

function countLines(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  if (!text.length) return 0;
  return text.split(/\r?\n/).length;
}

if (!fs.existsSync(coreSrc)) {
  console.error(`Missing directory: ${coreSrc}`);
  process.exit(1);
}

const files = walk(coreSrc);
let total = 0;
const rows = files.map((f) => {
  const n = countLines(f);
  total += n;
  return { rel: path.relative(root, f).replace(/\\/g, "/"), n };
});

console.log("tinyagent core/src line count (physical lines, .ts only)\n");
for (const { rel, n } of rows) {
  console.log(`${String(n).padStart(5)}  ${rel}`);
}
console.log(`${"─".repeat(40)}`);
console.log(`${String(total).padStart(5)}  total`);
console.log(`\n${files.length} file(s) under core/src`);