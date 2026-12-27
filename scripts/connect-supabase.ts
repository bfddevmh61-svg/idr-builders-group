/**
 * Connects to Supabase, then creates the tables and content there. Usage: npm run db:supabase
 * The password is typed once. Nothing is written until the setup succeeds; then .env is
 * pointed at Supabase so the site runs on it.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import postgres from "postgres";
import { connectionOptions } from "../src/db/connection";

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const prompt = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = prompt[Symbol.asyncIterator]();

async function ask(question: string, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const { value } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  return String(value ?? "").trim();
}

/** Reads user, server and port from the pasted address, ignoring whatever stands in for the password. */
function parseAddress(text: string) {
  const match = /postgres(?:ql)?:\/\/([^:@/\s]+)(?::.*)?@([^@:/\s]+)(?::(\d+))?\/([^?\s"']+)/.exec(text);
  if (!match) throw new Error("That is not a database address. It must start with postgresql:// (not https://). In Supabase: Connect > Transaction pooler.");
  const [, user, host, port = "5432", database] = match;
  if (/^db\..+\.supabase\.co$/.test(host!)) {
    throw new Error("That is the Direct connection address, which many networks and Vercel cannot reach. Copy the Transaction pooler address instead.");
  }
  if (!host!.endsWith(".pooler.supabase.com")) throw new Error("That is not a Supabase pooler address. In Supabase: Connect > Transaction pooler.");
  return { user, host, port, database };
}

function explain(error: unknown) {
  const { code = "", message = "" } = error as { code?: string; message?: string };
  if (code === "28P01" || /password authentication/i.test(message)) return "Wrong database password. This is not your Supabase login password. Reset it in Supabase under Database settings.";
  if (/tenant|not found/i.test(message) && code !== "ENOTFOUND") return "Supabase does not know this project. Copy the address again, and check that the project is not paused.";
  if (code === "ENOTFOUND") return "The server name does not exist. Copy the address again, and check your internet connection.";
  if (/TIMEOUT|TIMEDOUT|REFUSED/.test(code)) return "Supabase could not be reached. A firewall, VPN or office network may block port 6543. Try a phone hotspot.";
  return `${code} ${message}`;
}

/**
 * Points .env at Supabase, keeping every other setting, comment and line ending as it is.
 * DATABASE_SSL is left empty on purpose: a remote database then uses TLS with a certificate
 * check, which for Supabase means its own root (see src/db/connection.ts).
 */
function pointEnvAtSupabase(address: string) {
  const existing = existsSync(".env") ? readFileSync(".env", "utf8") : "";
  const newline = existing.includes("\r\n") ? "\r\n" : "\n";
  let text = existing;
  for (const [key, value] of Object.entries({ DATABASE_URL: address, DATABASE_SSL: "" })) {
    // Stops at the line's end without eating it, so CRLF files stay CRLF.
    const pattern = new RegExp(`^${key}=[^\r\n]*`, "m");
    const line = `${key}=${value}`;
    const kept = text ? `${text.replace(/[\r\n]*$/, "")}${newline}` : "";
    text = pattern.test(text) ? text.replace(pattern, line) : `${kept}${line}`;
  }
  writeFileSync(".env", text.endsWith(newline) ? text : `${text}${newline}`);
}

try {
  console.log("In Supabase, open your project > Connect > Transaction pooler, and copy the address.\n");
  const { user, host, port, database } = parseAddress(await ask("Paste the address: "));
  const password = await ask("Database password (stays invisible while you type): ", true);
  if (!password) throw new Error("No password was typed.");
  prompt.close();

  const address = `postgresql://${user}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
  const { url, ...options } = connectionOptions(address, "verify-full");
  const sql = postgres(url, { ...options, max: 1, connect_timeout: 15 });
  try {
    await sql`select 1`;
  } catch (error) {
    throw new Error(explain(error));
  } finally {
    await sql.end({ timeout: 1 });
  }
  console.log("\nConnected to Supabase. Creating the tables and content...\n");

  const env = { ...process.env, DATABASE_URL: address, DATABASE_SSL: "verify-full" };
  const { status } = spawnSync("npm run db:setup", { shell: true, stdio: "inherit", env });
  if (status !== 0) throw new Error("Connected, but the setup did not finish. See the message above.");

  pointEnvAtSupabase(address);
  console.log("\n.env now points at Supabase, password included. It is never committed.");
  console.log("The local database in .postgres is untouched; npm run db:local points .env back at it.");

  console.log("\nNow choose the login for your website's /admin page.\n");
  process.exitCode = spawnSync("npm run admin:create", { shell: true, stdio: "inherit", env }).status ?? 1;
} catch (error) {
  console.error(`\nNot finished: ${(error as Error).message}`);
  process.exitCode = 1;
} finally {
  prompt.close();
}
