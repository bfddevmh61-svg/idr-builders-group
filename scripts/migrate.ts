import "./load-env";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const { sqlClient } = await import("@/db/client");
await migrate(drizzle(sqlClient), { migrationsFolder: "db/migrations" });
await sqlClient.end();
console.log("Database tables are up to date.");
