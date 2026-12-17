import { neon } from "@neondatabase/serverless";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;
const email = String(process.env.CMS_ADMIN_EMAIL || "admin@desireedunepal.com").trim().toLowerCase();
if (!connectionString) throw new Error("DATABASE_URL is required for the read-only admin diagnostic.");

const connection = new URL(connectionString);
const sql = neon(connectionString);
const [database] = await sql.query(`
  SELECT current_database() AS database_name,
         current_setting('neon.timeline_id', true) AS neon_timeline_id,
         current_setting('neon.tenant_id', true) AS neon_tenant_id
`);
const users = await sql.query(
  "SELECT email, name, role, active, password_hash, updated_at FROM cms_admin_users WHERE email = $1",
  [email],
);
const [loginState] = await sql.query(`
  SELECT COALESCE(MAX(attempts), 0)::int AS highest_attempt_count,
         COALESCE(BOOL_OR(locked_until > NOW()), FALSE) AS any_login_lock
  FROM cms_login_attempts
`);
const [sessionState] = await sql.query(
  "SELECT COUNT(*)::int AS active_session_count FROM cms_admin_sessions WHERE email = $1 AND expires_at > NOW()",
  [email],
);
const user = users[0];
const hashValid = Boolean(user?.password_hash && /^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(user.password_hash));
const envHash = process.env.CMS_ADMIN_PASSWORD_HASH || "";
const endpointId = connection.hostname.split(".")[0].replace(/-pooler$/, "");

console.log(JSON.stringify({
  connected: true,
  endpointId,
  region: connection.hostname.split(".").slice(1).join("."),
  database: database?.database_name ?? null,
  neonTimelineId: database?.neon_timeline_id ?? null,
  neonTenantId: database?.neon_tenant_id ?? null,
  expectedBranchId: "br-green-brook-biinr5a1",
  branchIdResolved: false,
  configuredAdminEmailMatches: email === "admin@desireedunepal.com",
  adminFound: Boolean(user),
  adminCountForEmail: users.length,
  adminEmail: user?.email ?? null,
  role: user?.role ?? null,
  active: user?.active ?? null,
  passwordHashFormatCompatible: hashValid,
  localEnvHashMatchesDatabase: Boolean(hashValid && envHash && user?.password_hash === envHash),
  activeSessionCount: sessionState?.active_session_count ?? null,
  anyLoginLockPresent: loginState?.any_login_lock ?? null,
  highestLoginAttemptCount: loginState?.highest_attempt_count ?? null,
  updatedAt: user?.updated_at ?? null,
}, null, 2));
