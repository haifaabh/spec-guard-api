import { execFileSync } from "node:child_process";
import { toFindings } from "./findings.js";

const [base, head, format = "text"] = process.argv.slice(2);

if (!base || !head) {
  console.error("Usage: npm run check -- <old-spec> <new-spec>");
  process.exit(2);
}

const args = ["breaking", "--allow-external-refs=false", "--format", "json", base, head];
const bin = process.env.OASDIFF_BIN;
const output = bin
  ? execFileSync(bin, args, { encoding: "utf8" })
  : execFileSync("docker", ["run", "--rm", "-v", `${process.cwd()}:/work`, "-w", "/work",
      "tufin/oasdiff:v1.18.1", ...args], { encoding: "utf8" });

const findings = toFindings(output);

if (format === "json") {
  console.log(JSON.stringify(findings, null, 2));
} else if (format === "markdown") {
  console.log("# API compatibility report\n");
  console.log(`${findings.length} finding(s)\n`);
  for (const f of findings) {
    console.log(`- **${f.severity}** \`${f.method} ${f.path}\`: ${f.message}`);
  }
} else {
  for (const f of findings) {
    console.log(`[${f.severity}] ${f.method} ${f.path}: ${f.message}`);
  }
  console.log(`${findings.length} finding(s)`);
}

process.exitCode = findings.some((f) => f.severity === "error") ? 1 : 0;
