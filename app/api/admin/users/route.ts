import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession, getMutationSession, hashPassword, type AdminRole } from "@/lib/cms/auth";
import { cmsSql, writeActivity } from "@/lib/cms/db";
import { CmsRequestError, readJsonObject } from "@/lib/cms/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const roles = new Set<AdminRole>(["super_admin", "admin", "editor"]);
const denied = () => NextResponse.json({ error: "Only a Super Admin can manage accounts." }, { status: 403 });

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  if (session.role !== "super_admin") return denied();
  const sql = cmsSql();
  const users = await sql.query("SELECT email, name, role, permissions, active, created_at AS \"createdAt\", updated_at AS \"updatedAt\" FROM cms_admin_users ORDER BY created_at ASC");
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const session = await getMutationSession(request);
  if (!session) return NextResponse.json({ error: "Sign-in or session verification required." }, { status: 401 });
  if (session.role !== "super_admin") return denied();
  let body: Record<string, unknown>;
  try { body = await readJsonObject(request, 32_000); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid request." }, { status: error instanceof CmsRequestError ? error.status : 400 }); }
  const email = String(body.email ?? "").trim().toLowerCase();
  const name = String(body.name ?? "").trim().slice(0, 120);
  const role = String(body.role ?? "editor") as AdminRole;
  const password = String(body.password ?? "");
  const permissions = Array.isArray(body.permissions) ? body.permissions.filter((value: unknown) => typeof value === "string").slice(0, 30) : [];
  if (!/^\S+@\S+\.\S+$/.test(email) || !name || !roles.has(role) || password.length < 14 || password.length > 300) return NextResponse.json({ error: "Provide a valid email, name, role, and password of at least 14 characters." }, { status: 400 });
  const sql = cmsSql();
  try {
    const passwordHash = await hashPassword(password);
    await sql.query("INSERT INTO cms_admin_users (email, name, role, password_hash, permissions) VALUES ($1, $2, $3, $4, $5::jsonb)", [email, name, role, passwordHash, JSON.stringify(permissions)]);
    await writeActivity({ actor: session.email, action: "user-create", collection: "adminUsers", summary: `Added ${role} account ${email}` });
    return NextResponse.json({ user: { email, name, role, permissions, active: true } }, { status: 201 });
  } catch (error) {
    const conflict = error instanceof Error && error.message.toLowerCase().includes("duplicate");
    return NextResponse.json({ error: conflict ? "An account already uses that email." : "The account could not be created." }, { status: conflict ? 409 : 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getMutationSession(request);
  if (!session) return NextResponse.json({ error: "Sign-in or session verification required." }, { status: 401 });
  if (session.role !== "super_admin") return denied();
  let body: Record<string, unknown>;
  try { body = await readJsonObject(request, 32_000); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid request." }, { status: error instanceof CmsRequestError ? error.status : 400 }); }
  const email = String(body.email ?? "").trim().toLowerCase();
  const role = String(body.role ?? "") as AdminRole;
  const active = body.active;
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Choose an account." }, { status: 400 });
  if (email === session.email && active === false) return NextResponse.json({ error: "You cannot disable the signed-in account." }, { status: 400 });
  const sql = cmsSql();
  const users = await sql.query("SELECT email, role FROM cms_admin_users WHERE email = $1 LIMIT 1", [email]) as unknown as Array<{ email: string; role: AdminRole }>;
  if (!users[0]) return NextResponse.json({ error: "Account not found." }, { status: 404 });
  if (users[0].role === "super_admin" && (active === false || (role && role !== "super_admin"))) {
    const superAdmins = await sql.query("SELECT COUNT(*)::int AS total FROM cms_admin_users WHERE role = 'super_admin' AND active = TRUE") as unknown as Array<{ total: number }>;
    if ((superAdmins[0]?.total ?? 0) <= 1) return NextResponse.json({ error: "At least one active Super Admin must remain." }, { status: 400 });
  }
  if (role && !roles.has(role)) return NextResponse.json({ error: "Choose a valid role." }, { status: 400 });
  if (password && password.length < 14) return NextResponse.json({ error: "A replacement password must contain at least 14 characters." }, { status: 400 });
  const hash = password ? await hashPassword(password) : null;
  await sql.query("UPDATE cms_admin_users SET role = COALESCE($2, role), active = COALESCE($3, active), password_hash = COALESCE($4, password_hash), updated_at = NOW() WHERE email = $1", [email, role || null, typeof active === "boolean" ? active : null, hash]);
  if (hash || typeof active === "boolean") await sql.query("DELETE FROM cms_admin_sessions WHERE email = $1", [email]);
  await writeActivity({ actor: session.email, action: "user-update", collection: "adminUsers", summary: `Updated account ${email}` });
  return NextResponse.json({ ok: true });
}

