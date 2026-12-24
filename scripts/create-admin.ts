/** Creates an admin login, or resets its password. The password is typed, never passed as an argument. */
import "./load-env";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { adminSessions, adminUsers } from "@/db/schema";
import { hashPassword } from "@/lib/password";

const { db, sqlClient } = await import("@/db/client");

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
  return String(value ?? "");
}

try {
  const email = z.email().parse((await ask("Email: ")).trim().toLowerCase());
  const password = await ask("Password (at least 12 characters): ", true);
  if (password.length < 12) throw new Error("The password must be at least 12 characters.");
  if ((await ask("Repeat password: ", true)) !== password) throw new Error("The passwords do not match.");

  const passwordHash = await hashPassword(password);
  const [user] = await db
    .insert(adminUsers)
    .values({ email, passwordHash })
    .onConflictDoUpdate({ target: adminUsers.email, set: { passwordHash } })
    .returning({ id: adminUsers.id });
  await db.delete(adminSessions).where(eq(adminSessions.userId, user!.id));
  console.log(`Admin login saved for ${email}. Sign in at /admin`);
} catch (error) {
  console.error(error instanceof z.ZodError ? "That is not a valid email address." : (error as Error).message);
  process.exitCode = 1;
} finally {
  prompt.close();
  await sqlClient.end();
}
