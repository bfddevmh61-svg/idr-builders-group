import "server-only";
import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db/client";
import { rateLimits } from "@/db/schema";
import { env } from "@/lib/env";

/**
 * Visitor address. The last entry of X-Forwarded-For is the one our own proxy
 * added; earlier entries can be faked by the visitor. This is only reliable
 * behind a reverse proxy, which is why "npm start" listens on 127.0.0.1.
 */
export async function clientAddress(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "unknown";
}

/** Counts a hit and reports whether the caller is still within the limit. */
export async function withinLimit(action: string, subject: string, limit: number, windowMinutes: number) {
  const key = createHmac("sha256", env.APP_SECRET).update(`${action}:${subject}`).digest("hex");
  const resetAt = sql`now() + make_interval(mins => ${windowMinutes})`;

  // One atomic statement, so parallel requests cannot slip past the counter.
  const [row] = await db
    .insert(rateLimits)
    .values({ key, hits: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        hits: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.hits} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} < now() then ${resetAt} else ${rateLimits.resetAt} end`,
      },
    })
    .returning({ hits: rateLimits.hits });

  if (Math.random() < 0.02) await db.delete(rateLimits).where(lt(rateLimits.resetAt, sql`now()`));
  return (row?.hits ?? 1) <= limit;
}
