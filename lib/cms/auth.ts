import "server-only";
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { cmsSql } from "@/lib/cms/db";

const scrypt = promisify(scryptCallback);
export const SESSION_COOKIE = "desire_cms_session";
export type AdminRole = "super_admin" | "admin" | "editor";
export type AdminSession = { email: string; name: string; role: AdminRole; permissions: string[]; csrf: string; sessionId: string; expiresAt: number };

function secret() {
  const value = process.env.CMS_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("CMS_SESSION_SECRET must contain at least 32 characters.");
  return value;
}

function signature(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function encodeSession(session: AdminSession) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

export function decodeSession(value?: string | null): AdminSession | null {
  if (!value) return null;
  const [payload, provided] = value.split(".");
  if (!payload || !provided) return null;
  try {
    const expected = Buffer.from(signature(payload));
    const actual = Buffer.from(provided);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSession;
    if (!session.email || !session.csrf || !session.sessionId || !session.expiresAt || session.expiresAt <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export function sessionIdHash(sessionId: string) {
  return createHmac("sha256", secret()).update(sessionId).digest("hex");
}

export async function getAdminSession() {
  const session = decodeSession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const sql = cmsSql();
  const users = await sql.query(
    `SELECT u.name, u.role, u.permissions, u.active
     FROM cms_admin_users u
     INNER JOIN cms_admin_sessions s ON s.email = u.email
     WHERE u.email = $1 AND s.session_id_hash = $2 AND s.expires_at > NOW()
     LIMIT 1`,
    [session.email, sessionIdHash(session.sessionId)],
  ) as unknown as Array<{ name: string; role: AdminRole; permissions: string[]; active: boolean }>;
  const user = users[0];
  if (!user?.active) return null;
  return { ...session, name: user.name, role: user.role, permissions: Array.isArray(user.permissions) ? user.permissions : [] };
}

export async function getMutationSession(request: Request) {
  const session = await getAdminSession();
  const supplied = request.headers.get("x-cms-csrf") ?? "";
  if (!session || !supplied) return null;
  const expected = Buffer.from(session.csrf);
  const actual = Buffer.from(supplied);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  return session;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !/^[a-f0-9]{128}$/i.test(expectedHex ?? "")) return false;
  const actual = await scrypt(password, Buffer.from(salt, "hex"), 64) as Buffer;
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64) as Buffer;
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function mayManage(session: AdminSession, collection: string, action: "read" | "write" | "delete") {
  if (session.role === "super_admin") return true;
  if (session.role === "admin") return collection !== "adminUsers" || action === "read";
  return action !== "delete" && session.permissions.includes(collection);
}

export function newSession(email: string, role: AdminRole, permissions: string[] = [], remember = false): { value: string; session: AdminSession; maxAge: number } {
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 12;
  const session: AdminSession = { email, name: email.split("@")[0], role, permissions, csrf: randomBytes(24).toString("base64url"), sessionId: randomBytes(32).toString("base64url"), expiresAt: Date.now() + maxAge * 1000 };
  return { value: encodeSession(session), session, maxAge };
}

