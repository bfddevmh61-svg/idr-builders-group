import { SUPABASE_CA } from "./supabase-ca";

/** Port of Supabase's transaction pooler, the right choice for serverless hosts such as Vercel. */
const TRANSACTION_POOLER_PORT = "6543";

/** Turns DATABASE_URL into driver settings, including what Supabase needs. */
export function connectionOptions(databaseUrl: string, sslMode?: "disable" | "verify-full") {
  const url = new URL(databaseUrl);
  // Extras such as ?pgbouncer=true or ?supa=... are for other tools; the driver would send them to the server.
  url.search = "";

  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const isSupabase = /\.supabase\.(com|co)$/.test(url.hostname);
  const useTls = sslMode ? sslMode !== "disable" : !isLocal;

  const isTransactionPooler = url.port === TRANSACTION_POOLER_PORT;

  return {
    url: url.toString(),
    // Always checks the certificate; Supabase's is signed by its own root.
    ssl: !useTls ? false : isSupabase ? { ca: SUPABASE_CA } : ("verify-full" as const),
    // The transaction pooler does not support prepared statements.
    prepare: !isTransactionPooler,
    // Nor several queries in flight on one connection: they hang until the statement timeout.
    max_pipeline: isTransactionPooler ? 1 : 100,
  };
}
