/**
 * Runs a private PostgreSQL for development, in the .postgres folder.
 *
 *   npm run db:local   creates it (first time), points .env at it and starts it
 *   npm run dev        starts it again when needed (this script with --if-present)
 *
 * It only accepts connections from this computer and never touches other PostgreSQL servers.
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import postgres from "postgres";

const PORT = 5433;
const folder = path.resolve(".postgres");
const data = path.join(folder, "data");
const adminPasswordFile = path.join(folder, "postgres-password.txt");

/** Folder with pg_ctl and initdb: PG_BIN, the Windows installer's registry entry, or the PATH. */
function findPrograms(): string {
  if (process.env.PG_BIN) return process.env.PG_BIN;
  if (process.platform === "win32") {
    const { stdout } = spawnSync("reg", ["query", "HKLM\\SOFTWARE\\PostgreSQL\\Installations", "/s", "/v", "Base Directory"], { encoding: "utf8" });
    const installed = [...(stdout ?? "").matchAll(/REG_SZ\s+(.+?)\s*$/gm)].map((match) => path.join(match[1]!, "bin"));
    const found = installed.filter((bin) => existsSync(path.join(bin, "initdb.exe"))).at(-1);
    if (found) return found;
  }
  return "";
}
const bin = findPrograms();
const program = (name: string) => (bin ? path.join(bin, name) : name);

const isRunning = () => spawnSync(program("pg_ctl"), ["status", "-D", data], { stdio: "ignore" }).status === 0;

async function start() {
  if (isRunning()) return;
  // Detached, so Ctrl+C in the dev server's window does not stop the database.
  const options = `-p ${PORT} -c listen_addresses=127.0.0.1`;
  const child = spawn(program("pg_ctl"), ["start", "-w", "-D", data, "-l", path.join(folder, "log.txt"), "-o", options], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  const code = await new Promise((resolve, reject) => child.on("exit", resolve).on("error", reject));
  if (code !== 0) throw new Error(`The local database did not start. See ${path.join(folder, "log.txt")}`);
  console.log(`Local database started on port ${PORT}.`);
}

async function create() {
  mkdirSync(folder, { recursive: true });
  const adminPassword = randomBytes(24).toString("hex");
  writeFileSync(adminPasswordFile, adminPassword, { mode: 0o600 });
  execFileSync(program("initdb"), ["-D", data, "-U", "postgres", "--auth=scram-sha-256", `--pwfile=${adminPasswordFile}`, "--encoding=UTF8", "--locale=C"], { stdio: "ignore" });
}

/** Creates the site's own user and database, and writes the connection to .env. */
async function connectSite() {
  const password = randomBytes(24).toString("hex");
  const sql = postgres({ host: "127.0.0.1", port: PORT, user: "postgres", database: "postgres", password: readFileSync(adminPasswordFile, "utf8"), onnotice: () => {} });
  try {
    const [role] = await sql`select 1 from pg_roles where rolname = 'idr_app'`;
    await sql.unsafe(`${role ? "alter" : "create"} role idr_app login password '${password}'`);
    const [database] = await sql`select 1 from pg_database where datname = 'idr_builders'`;
    if (!database) await sql.unsafe("create database idr_builders owner idr_app");
  } finally {
    await sql.end();
  }

  if (!existsSync(".env")) copyFileSync(".env.example", ".env");
  const settings = readFileSync(".env", "utf8")
    .replace(/^DATABASE_URL=.*$/m, `DATABASE_URL=postgresql://idr_app:${password}@127.0.0.1:${PORT}/idr_builders`)
    .replace(/^DATABASE_SSL=.*$/m, "DATABASE_SSL=disable")
    .replace(/^APP_SECRET=\s*$/m, `APP_SECRET=${randomBytes(32).toString("hex")}`);
  writeFileSync(".env", settings);
  console.log("Local database is ready and .env points to it.");
}

const exists = existsSync(path.join(data, "PG_VERSION"));
try {
  if (process.argv.includes("--if-present")) {
    if (exists) await start();
  } else {
    if (!exists) await create();
    await start();
    await connectSite();
  }
} catch (error) {
  const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
  console.error(missing ? "PostgreSQL was not found. Install it, or set PG_BIN to its bin folder." : (error as Error).message);
  process.exitCode = 1;
}
