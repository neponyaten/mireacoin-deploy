import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

const root = new URL("../", import.meta.url);
config({ path: fileURLToPath(new URL(".env", root)), quiet: true });
const action = process.argv[2];
if (action !== "build" && action !== "deploy") throw new Error("Expected build or deploy");

const database = (action === "deploy" && process.env.DATABASE_DIRECT_URL) || process.env.DATABASE_URL;
if (!database || !/^postgres(?:ql)?:\/\//i.test(database)) {
  throw new Error("Set a PostgreSQL DATABASE_URL before running the Vercel build or migrations.");
}

const source = readFileSync(new URL("prisma/schema.prisma", root), "utf8");
const schema = source.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"');
if (schema === source) throw new Error("Expected the SQLite Prisma schema");
writeFileSync(new URL("prisma/postgres/schema.prisma", root), schema);

const env = { ...process.env, MIREA_DATABASE_PROVIDER: "postgresql", DATABASE_URL: database };
const prisma = "node_modules/prisma/build/index.js";

function run(entry, ...args) {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL(entry, root)), ...args], { cwd: root, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (action === "deploy") {
  run(prisma, "migrate", "deploy");
} else {
  run(prisma, "generate");
  run("node_modules/next/dist/bin/next", "build");
}
