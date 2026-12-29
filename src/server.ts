import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import Fastify from "fastify";
import { toFindings } from "./findings.js";

const run = promisify(execFile);
const app = Fastify({ bodyLimit: 200_000 });

app.get("/sample", async () => ({
  base: await readFile("examples/openapi-v1.yaml", "utf8"),
  head: await readFile("examples/openapi-v2.yaml", "utf8"),
}));

app.post<{ Body: { base: string; head: string } }>("/compare", async (req, reply) => {
  const dir = await mkdtemp(join(tmpdir(), "spec-"));
  try {
    await writeFile(join(dir, "base.yaml"), req.body.base);
    await writeFile(join(dir, "head.yaml"), req.body.head);
    const { stdout } = await run("docker", [
      "run", "--rm", "--network", "none", "-v", `${dir}:/work`, "-w", "/work",
      "tufin/oasdiff:v1.18.1", "breaking", "--allow-external-refs=false",
      "--format", "json", "base.yaml", "head.yaml",
    ], { timeout: 15_000 });
    return toFindings(stdout);
  } catch (err) {
    console.error(err);
    return reply.code(400).send({ error: "Could not compare these specs." });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

await app.listen({ port: 3000 });
console.log("http://localhost:3000");
