import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "must start with postgresql://"),
  DATABASE_SSL: z.enum(["disable", "verify-full"]).default("disable"),
  SITE_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  APP_SECRET: z.string().min(32, "must be at least 32 characters"),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Check your .env file (see .env.example):\n${problems.join("\n")}`);
}

export const env = parsed.data;
