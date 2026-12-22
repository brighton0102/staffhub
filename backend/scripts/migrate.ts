import { readdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";

import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const database = process.argv[2];

const psql = process.env.PSQL_PATH || "psql";

// Require an explicit database name
if (!database || !/^[a-zA-Z0-9_]+$/.test(database)) {
  throw new Error("Please provide a valid database name");
}

// READ MIGRATION FILES
const files = readdirSync("migrations")
  .filter((file) => /^\d+_[a-zA-Z0-9_]+\.sql$/.test(file))
  .sort();

// CREATE MIGRATION TRACKING TABLE
let sql = `
  SELECT pg_advisory_xact_lock(20261222);

  CREATE TABLE IF NOT EXISTS public.schema_migrations (
    filename TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`;

// CHECK AND EXECUTE EACH MIGRATION
for (const file of files) {
  sql += String.raw`
SELECT EXISTS (
  SELECT 1
  FROM public.schema_migrations
  WHERE filename = '${file}'
) AS already_applied
\gset

\if :already_applied
  \echo Skipping ${file}
\else
  \echo Executing ${file}
  \i migrations/${file}

  INSERT INTO public.schema_migrations (filename)
  VALUES ('${file}');
\endif
`;
}

// EXECUTE MIGRATIONS
const tempDirectory = mkdtempSync(join(tmpdir(), "staffhub-migrations-"));

const scriptPath = join(tempDirectory, "run.sql");

try {
  writeFileSync(scriptPath, sql);

  const result = spawnSync(
    psql,
    [
      "-X",
      "--host",
      "localhost",
      "--port",
      "5432",
      "--username",
      "postgres",
      "--dbname",
      database,
      "--set",
      "ON_ERROR_STOP=1",
      "--single-transaction",
      "--file",
      scriptPath,
    ],
    {
      stdio: "inherit",
    },
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error("Migration failed");
  }

  console.log("All migrations completed successfully");
} finally {
  rmSync(tempDirectory, {
    recursive: true,
    force: true,
  });
}
