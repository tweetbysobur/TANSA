// Creates missing tables. Safe to run on every deploy.
import { readFileSync } from "node:fs";
import { getMigrations } from "better-auth/db/migration";

if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL is not set. Skipping migrations.");
} else {
  const { auth } = await import("../lib/auth.ts");
  const { pool } = await import("../lib/db.ts");
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  await pool.query(readFileSync(new URL("../lib/schema.sql", import.meta.url), "utf8"));
  await pool.end();
  console.log("Database is up to date.");
}
