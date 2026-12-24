import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "must start with postgresql://"),
  DATABASE_SSL: z.enum(["disable", "verify-full"]).optional(),
  SITE_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  APP_SECRET: z.string().min(32, "must be at least 32 characters"),
});

const parsed = schema.safeParse({
  ...process.env,
  // Vercel's Supabase integration sets POSTGRES_URL rather than DATABASE_URL.
  DATABASE_URL: process.env.DATABASE_URL || process.env.POSTGRES_URL,
  DATABASE_SSL: process.env.DATABASE_SSL || undefined,
});
if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Missing or invalid settings. Set them in .env, or on Vercel under Settings > Environment Variables (see .env.example):\n${problems.join("\n")}`);
}

export const env = parsed.data;
