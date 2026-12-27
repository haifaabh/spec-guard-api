import { execFileSync } from "node:child_process";
import { toFindings } from "./findings.js";

const [base, head] = process.argv.slice(2);

if (!base || !head) {
  console.error("Usage: npm run check -- <old-spec> <new-spec>");
  process.exit(2);
}

const output = execFileSync(
  "docker",
  ["run", "--rm", "-v", `${process.cwd()}:/work`, "-w", "/work",
   "tufin/oasdiff", "breaking", "--format", "json", base, head],
  { encoding: "utf8" },
);

const findings = toFindings(output);

for (const f of findings) {
  console.log(`[${f.severity}] ${f.method} ${f.path}: ${f.message}`);
}
console.log(`${findings.length} finding(s)`);

process.exitCode = findings.some((f) => f.severity === "error") ? 1 : 0;
