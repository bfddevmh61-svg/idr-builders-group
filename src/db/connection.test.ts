import assert from "node:assert/strict";
import { test } from "node:test";
import { connectionOptions } from "./connection";

const pooler = "postgresql://postgres.ref:pw%40x@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";

test("Supabase pooler: checked TLS, no prepared statements or pipelining, no extra parameters", () => {
  const options = connectionOptions(`${pooler}?sslmode=require&supa=base-pooler.x`);
  assert.equal(options.url, pooler);
  assert.equal(options.prepare, false);
  assert.equal(options.max_pipeline, 1);
  assert.ok(options.ssl && typeof options.ssl === "object" && options.ssl.ca.includes("BEGIN CERTIFICATE"));
});

test("local database: no TLS, prepared statements", () => {
  const options = connectionOptions("postgresql://idr_app:pw@127.0.0.1:5433/idr_builders");
  assert.equal(options.ssl, false);
  assert.equal(options.prepare, true);
});

test("other remote databases are checked against the public certificate authorities", () => {
  assert.equal(connectionOptions("postgresql://u:p@db.example.com:5432/x").ssl, "verify-full");
  assert.equal(connectionOptions("postgresql://u:p@supabase.com.example.com/x").ssl, "verify-full");
});
