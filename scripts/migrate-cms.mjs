import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
import nextEnv from "@next/env";
const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const collectionKeys = [
  "homepage", "pages", "destinations", "services", "about", "team", "branches", "testimonials", "universities", "courses", "scholarships",
  "financialGuides", "studentSupport", "parentGuides", "interviewQuestions", "faqs", "blogPosts", "blogCategories", "appointments", "enquiries",
  "contact", "imageCredits", "navigation", "siteSettings", "privacyPolicy", "seoSettings",
];

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL to a Neon PostgreSQL connection string before running the CMS migration.");

const sql = neon(url);
const schema = await readFile(new URL("./cms-schema.sql", import.meta.url), "utf8");
for (const statement of schema.split(";").map((part) => part.trim()).filter(Boolean)) {
  await sql.query(statement);
}

for (const key of collectionKeys) {
  const table = `cms_${key}`;
  await sql.query(`CREATE TABLE IF NOT EXISTS ${table} (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled', 'archived')),
    position INTEGER NOT NULL DEFAULT 0,
    scheduled_at TIMESTAMPTZ,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by TEXT NOT NULL,
    updated_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await sql.query(`CREATE INDEX IF NOT EXISTS ${table}_updated_idx ON ${table} (updated_at DESC)`);
  await sql.query(`CREATE INDEX IF NOT EXISTS ${table}_status_position_idx ON ${table} (status, position)`);
  await sql.query(`CREATE UNIQUE INDEX IF NOT EXISTS ${table}_slug_unique_idx ON ${table} (slug) WHERE slug IS NOT NULL`);
}

console.log(`CMS schema ready: ${collectionKeys.length} content collections, users, media, revisions, and activity logs.`);
