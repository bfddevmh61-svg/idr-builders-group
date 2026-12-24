import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db/client";
import { adminSessions, adminUsers } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/password";

const SESSION_HOURS = 12;
const secure = process.env.NODE_ENV === "production";
// The __Host- prefix makes browsers insist on HTTPS, path "/" and no other domain.
const COOKIE = secure ? "__Host-admin" : "admin";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

let decoy: Promise<string> | undefined;

/** Checks the login and starts a session. Unknown emails take as long as wrong passwords. */
export async function signIn(email: string, password: string): Promise<boolean> {
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email.toLowerCase()));
  const hash = user?.passwordHash ?? (await (decoy ??= hashPassword(randomBytes(16).toString("hex"))));
  const matches = await verifyPassword(password, hash);
  if (!user || !matches) return false;

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, sql`now()`));
  await db.insert(adminSessions).values({ tokenHash: hashToken(token), userId: user.id, expiresAt });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure, sameSite: "strict", path: "/", expires: expiresAt });
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token)));
  jar.set(COOKIE, "", { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: 0 });
}

export const currentAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ id: adminUsers.id, email: adminUsers.email })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(and(eq(adminSessions.tokenHash, hashToken(token)), gt(adminSessions.expiresAt, sql`now()`)));
  return row ?? null;
});

/** Call first in every admin page and admin action. */
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
