import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import rateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";
import Fastify from "fastify";
import { toFindings } from "./findings.js";

const run = promisify(execFile);
const app = Fastify({ bodyLimit: 200_000, logger: true, trustProxy: "loopback,uniquelocal" });

// Behind Render, req.ip is a changing proxy address. Cloudflare sends the visitor's in this header.
await app.register(rateLimit, {
  global: false,
  keyGenerator: (req) => String(req.headers["cf-connecting-ip"] ?? req.ip),
});
await app.register(fastifyStatic, { root: join(process.cwd(), "web/dist") });

app.get("/sample", async () => ({
  base: await readFile("examples/openapi-v1.yaml", "utf8"),
  head: await readFile("examples/openapi-v2.yaml", "utf8"),
}));

// Inside the container OASDIFF_BIN is set. On your computer it uses Docker.
async function oasdiff(dir: string) {
  const args = ["breaking", "--allow-external-refs=false", "--format", "json",
    "base.yaml", "head.yaml"];
  const bin = process.env.OASDIFF_BIN;
  const { stdout } = bin
    ? await run(bin, args, { cwd: dir, timeout: 15_000 })
    : await run("docker", ["run", "--rm", "--network", "none", "-v", `${dir}:/work`,
        "-w", "/work", "tufin/oasdiff:v1.18.1", ...args], { timeout: 15_000 });
  return stdout;
}

app.post<{ Body: { base: string; head: string } }>(
  "/compare",
  { config: { rateLimit: { max: 30, timeWindow: "1 minute" } } },
  async (req, reply) => {
    const dir = await mkdtemp(join(tmpdir(), "spec-"));
    try {
      await writeFile(join(dir, "base.yaml"), req.body.base);
      await writeFile(join(dir, "head.yaml"), req.body.head);
      return toFindings(await oasdiff(dir));
    } catch (err) {
      req.log.error(err);
      return reply.code(400).send({ error: "Could not compare these specs." });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  },
);

await app.listen({ port: Number(process.env.PORT ?? 3000), host: process.env.HOST ?? "127.0.0.1" });
console.log("Server ready");
