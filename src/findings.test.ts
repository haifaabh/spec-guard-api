import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { toFindings } from "./findings.js";

test("reports both removed properties as errors", () => {
  const findings = toFindings(readFileSync("examples/findings.json", "utf8"));

  assert.equal(findings.length, 2);
  assert.ok(findings.every((f) => f.severity === "error"));
  assert.equal(findings[0]?.path, "/users/{id}");
});