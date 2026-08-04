import postgres from "postgres";

function getDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL ?? process.env["database-url"];
  const databasePassword =
    process.env.DATABASE_PASSWORD ?? process.env["database-password"];

  if (!databaseUrl) {
    throw new Error(
      "Missing DATABASE_URL or database-url. Add the Supabase Postgres connection string to .env.",
    );
  }

  if (!databasePassword) {
    return databaseUrl;
  }

  const parsedUrl = new URL(databaseUrl);
  parsedUrl.password = databasePassword;

  return parsedUrl.toString();
}

/** Server-only SQL client for the Supabase Postgres database. */
export const sql = postgres(getDatabaseUrl(), {
  connect_timeout: 10,
  idle_timeout: 20,
  max: 5,
  ssl: "require",
});
