/**
 * Builtin tool unit tests — imports from dist (built by `npm test`).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultRegistry } from "../dist/index.js";

test("calculator: evaluates a basic expression", async () => {
  const registry = createDefaultRegistry();
  const result = await registry.run("calculator", { expression: "(2 + 3) * 4" });
  assert.equal(result.ok, true);
  assert.equal(result.output, "20");
  assert.equal(result.data, 20);
});

const BLOCKED_HTTP_URLS = [
  ["localhost", "http://localhost/"],
  ["127.0.0.1", "http://127.0.0.1/"],
  ["169.254.169.254", "http://169.254.169.254/latest/meta-data/"],
  ["::1", "http://[::1]/"],
];

for (const [label, url] of BLOCKED_HTTP_URLS) {
  test(`http_get: blocks ${label}`, async () => {
    const registry = createDefaultRegistry();
    const result = await registry.run("http_get", { url });
    assert.equal(result.ok, false);
    assert.equal(result.output, "Private/local hosts blocked");
  });
}