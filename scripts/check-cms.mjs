import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL in .env.local or the deployment environment before running cms:check.");

const sql = neon(connectionString);
const collections = [
  "homepage", "pages", "destinations", "services", "about", "team", "branches", "testimonials", "universities", "courses", "scholarships",
  "financialGuides", "studentSupport", "parentGuides", "interviewQuestions", "faqs", "blogPosts", "blogCategories", "appointments", "enquiries",
  "contact", "imageCredits", "navigation", "siteSettings", "privacyPolicy", "seoSettings",
];
const requiredTables = [
  "cms_admin_users", "cms_admin_sessions", "cms_login_attempts", "cms_submission_limits", "cms_activity_logs", "cms_content_revisions", "cms_media_assets",
  ...collections.map((collection) => `cms_${collection}`),
].map((table) => table.toLowerCase());

const tables = await sql.query(
  `SELECT table_name FROM information_schema.tables WHERE table_schema = current_schema() AND table_name IN (${requiredTables.map((_, index) => `$${index + 1}`).join(", ")})`,
  requiredTables,
);
const existingTables = new Set(tables.map((row) => row.table_name));
const missingTables = requiredTables.filter((table) => !existingTables.has(table));
if (missingTables.length) throw new Error(`CMS schema is incomplete. Run cms:migrate first. Missing: ${missingTables.join(", ")}`);

const cleanup = [];
try {
  for (const collection of collections) {
    const table = `cms_${collection.toLowerCase()}`;
    const id = randomUUID();
    cleanup.push({ table, id });
    const slug = `cms-health-check-${id}`;
    await sql.query(
      `INSERT INTO ${table} (id, title, slug, status, position, data, created_by, updated_by) VALUES ($1, $2, $3, 'draft', 0, $4::jsonb, 'cms-health-check', 'cms-health-check')`,
      [id, `CMS ${collection} health check`, slug, JSON.stringify({ checked: true, collection })],
    );
    const [created] = await sql.query(`SELECT id, data FROM ${table} WHERE id = $1`, [id]);
    if (created?.id !== id || created?.data?.checked !== true) throw new Error(`CMS ${collection} create/read check failed.`);

    await sql.query(`UPDATE ${table} SET title = $2, updated_at = NOW() WHERE id = $1`, [id, `CMS ${collection} health check updated`]);
    const [updated] = await sql.query(`SELECT title FROM ${table} WHERE id = $1`, [id]);
    if (updated?.title !== `CMS ${collection} health check updated`) throw new Error(`CMS ${collection} update check failed.`);

    const [deleted] = await sql.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [id]);
    cleanup.pop();
    if (deleted?.id !== id) throw new Error(`CMS ${collection} delete check failed.`);
  }
} finally {
  for (const { table, id } of cleanup) await sql.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
}

console.log(`CMS database check passed: connection, ${requiredTables.length} tables, and create/read/update/delete for all ${collections.length} content modules.`);
