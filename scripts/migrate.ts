import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { sql } from "../src/features/db/server";

const migrationPath = resolve(
  process.cwd(),
  "src/features/db/migrations/001_create_profiles.sql",
);
const migration = await readFile(migrationPath, "utf8");

await sql.unsafe(migration);
const profiles = await sql`
  select id, display_name
  from public.profiles
  where id = '00000000-0000-0000-0000-000000000001'
`;

if (profiles.length !== 1) {
  throw new Error("Expected exactly one placeholder profile after migration.");
}

await sql.end();
console.log(
  `Applied profiles migration and verified placeholder profile: ${profiles[0].display_name}.`,
);
