import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import { connectionOptions } from "./connection";
import * as schema from "./schema";

function connect() {
  const { url, ssl, prepare } = connectionOptions(env.DATABASE_URL, env.DATABASE_SSL);
  return postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl,
    prepare,
  });
}

// Keep one pool across hot reloads in development, unless .env now names another database.
const store = globalThis as unknown as { pool?: { url: string; client: ReturnType<typeof connect> } };
export const sqlClient = store.pool?.url === env.DATABASE_URL ? store.pool.client : connect();
if (process.env.NODE_ENV !== "production") store.pool = { url: env.DATABASE_URL, client: sqlClient };

export const db = drizzle(sqlClient, { schema });
