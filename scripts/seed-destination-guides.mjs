import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { Module } from "node:module";
import ts from "typescript";
import { neon } from "@neondatabase/serverless";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

function loadTypeScript(relativePath) {
  const filename = path.join(process.cwd(), relativePath);
  const source = readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = new Module(filename);
  module.filename = filename;
  module.paths = Module._nodeModulePaths(path.dirname(filename));
  module._compile(output, filename);
  return module.exports;
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is missing; no database changes were made.");

// This endpoint was verified for the Development branch. Fail closed for every other host.
let hostname = "";
try { hostname = new URL(databaseUrl).hostname.toLowerCase(); } catch { throw new Error("DATABASE_URL is invalid; no database changes were made."); }
if (!hostname.startsWith("ep-floral-glade-biooo4s3.") && !hostname.startsWith("ep-floral-glade-biooo4s3-pooler.")) {
  throw new Error("Refusing to write: the configured database endpoint is not the verified Development branch.");
}

const { countries } = loadTypeScript("lib/content.ts");
const { destinationGuides } = loadTypeScript("lib/guide-content.ts");
const sql = neon(databaseUrl);
let updated = 0;
let alreadyPresent = 0;
let missing = 0;

for (const country of countries) {
  const guides = destinationGuides[country.slug];
  if (!Array.isArray(guides) || guides.length === 0) continue;
  const rows = await sql.query(
    `WITH old AS MATERIALIZED (
       SELECT id, title, slug, status, position, scheduled_at, data
       FROM cms_destinations
       WHERE slug = $1 AND NOT (data ? 'guides')
       FOR UPDATE
     ), updated AS (
       UPDATE cms_destinations
       SET data = data || jsonb_build_object('guides', $2::jsonb), updated_by = $3, updated_at = NOW()
       WHERE id = (SELECT id FROM old)
       RETURNING id, title, slug, status, position, scheduled_at, data
     ), revision AS (
       INSERT INTO cms_content_revisions (id, collection, record_id, previous_version, new_version, changed_by)
       SELECT $4, 'destinations', updated.id,
         jsonb_build_object('id', old.id, 'title', old.title, 'slug', old.slug, 'status', old.status, 'position', old.position, 'scheduledAt', old.scheduled_at, 'data', old.data),
         jsonb_build_object('id', updated.id, 'title', updated.title, 'slug', updated.slug, 'status', updated.status, 'position', updated.position, 'scheduledAt', updated.scheduled_at, 'data', updated.data), $3
       FROM old JOIN updated ON updated.id = old.id RETURNING id
     ), activity AS (
       INSERT INTO cms_activity_logs (id, actor, action, collection, record_id, summary)
       SELECT $5, $3, 'update', 'destinations', updated.id, 'Added editable study guides to ' || updated.title
       FROM updated JOIN revision ON TRUE RETURNING id
     )
     SELECT updated.id FROM updated JOIN revision ON TRUE JOIN activity ON TRUE`,
    [country.slug, JSON.stringify(guides), "development-content-seed", randomUUID(), randomUUID()],
  );
  if (rows.length) updated++;
  else {
    const existing = await sql.query("SELECT data ? 'guides' AS has_guides FROM cms_destinations WHERE slug = $1 LIMIT 1", [country.slug]);
    if (!existing.length) missing++;
    else alreadyPresent++;
  }
}

console.log(`Development destination guide backfill complete. Added: ${updated}; unchanged: ${alreadyPresent}; missing destination records: ${missing}.`);
