/**
 * Connects to Supabase, then creates the tables and content there. Usage: npm run db:supabase
 * The password is typed, used for this run only and never saved. .env is not changed.
 */
import { spawnSync } from "node:child_process";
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
  console.log("\nNow choose the login for your website's /admin page.\n");
  process.exitCode = spawnSync("npm run admin:create", { shell: true, stdio: "inherit", env }).status ?? 1;
} catch (error) {
  console.error(`\nNot finished: ${(error as Error).message}`);
  process.exitCode = 1;
} finally {
  prompt.close();
}
