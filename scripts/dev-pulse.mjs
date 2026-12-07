import { spawn } from "node:child_process";
import { closeSync, mkdirSync, openSync } from "node:fs";
import { fileURLToPath } from "node:url";

const project = new URL("../", import.meta.url);
const directory = new URL(".pulse-local/", project);
const database = new URL("mireacoin.db", directory);
mkdirSync(directory, { recursive: true });
closeSync(openSync(database, "a"));

const env = {
  ...process.env,
  DATABASE_URL: `file:${fileURLToPath(database).replaceAll("\\", "/")}`,
  MIREA_PULSE_LOCAL_MODE: "1",
};

function run(entry, args) {
  const cmd = fileURLToPath(new URL(entry, project));
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cmd, ...args], { cwd: project, env, stdio: "inherit" });
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
}

const prisma = "node_modules/prisma/build/index.js";
const generated = await run(prisma, ["generate"]);
const migrated = generated || await run(prisma, ["migrate", "deploy"]);
process.exitCode = migrated || await run("node_modules/next/dist/bin/next", ["dev", "--hostname", "127.0.0.1", "--port", "3000"]);
