import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { cmsSql } from "@/lib/cms/db";
import { newSession, sessionIdHash, SESSION_COOKIE, verifyPassword } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function ipDigest(request: Request) {
  const forwarded = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHmac("sha256", process.env.CMS_SESSION_SECRET!).update(forwarded).digest("hex");
}

export async function POST(request: Request) {
  try {
    if (!process.env.DATABASE_URL || !process.env.CMS_SESSION_SECRET || process.env.CMS_SESSION_SECRET.length < 32) {
      return NextResponse.json({ error: "Admin storage is not configured yet. Check DATABASE_URL and CMS_SESSION_SECRET." }, { status: 503 });
    }
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > 16_000) return NextResponse.json({ error: "The sign-in request is too large." }, { status: 413 });
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 16_000) return NextResponse.json({ error: "The sign-in request is too large." }, { status: 413 });
    let body: Record<string, unknown>;
    try { body = JSON.parse(raw) as Record<string, unknown>; } catch { return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 }); }
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const remember = body.remember === true;
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 1 || password.length > 300) {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }
    const sql = cmsSql();
    const digest = ipDigest(request);
    const locked = await sql.query("SELECT locked_until FROM cms_login_attempts WHERE ip_hash = $1", [digest]) as unknown as Array<{ locked_until: Date | null }>;
    if (locked[0]?.locked_until && new Date(locked[0].locked_until).getTime() > Date.now()) {
      return NextResponse.json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, { status: 429 });
    }
    const users = await sql.query(
      "SELECT email, name, role, permissions, password_hash, active FROM cms_admin_users WHERE email = $1 LIMIT 1", [email],
    ) as unknown as Array<{ email: string; name: string; role: "super_admin" | "admin" | "editor"; permissions: string[]; password_hash: string; active: boolean }>;
    const user = users[0];
    const valid = Boolean(user?.active && await verifyPassword(password, user.password_hash));
    if (!valid || !user) {
      await sql.query(
        `INSERT INTO cms_login_attempts (ip_hash, attempts, window_started_at, locked_until) VALUES ($1, 1, NOW(), NULL)
         ON CONFLICT (ip_hash) DO UPDATE SET
           attempts = CASE WHEN cms_login_attempts.window_started_at < NOW() - INTERVAL '15 minutes' THEN 1 ELSE cms_login_attempts.attempts + 1 END,
           window_started_at = CASE WHEN cms_login_attempts.window_started_at < NOW() - INTERVAL '15 minutes' THEN NOW() ELSE cms_login_attempts.window_started_at END,
           locked_until = CASE WHEN (CASE WHEN cms_login_attempts.window_started_at < NOW() - INTERVAL '15 minutes' THEN 1 ELSE cms_login_attempts.attempts + 1 END) >= 8 THEN NOW() + INTERVAL '15 minutes' ELSE NULL END`,
        [digest],
      );
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    await sql.query("DELETE FROM cms_login_attempts WHERE ip_hash = $1", [digest]);
    const { value, session, maxAge } = newSession(user.email, user.role, user.permissions ?? [], remember);
    await sql.transaction((tx) => [
      tx.query("UPDATE cms_admin_users SET updated_at = NOW() WHERE email = $1", [email]),
      tx.query("INSERT INTO cms_admin_sessions (session_id_hash, email, expires_at) VALUES ($1, $2, to_timestamp($3 / 1000.0))", [sessionIdHash(session.sessionId), user.email, session.expiresAt]),
      tx.query("INSERT INTO cms_activity_logs (id, actor, action, summary) VALUES ($1, $2, 'login', 'Administrator signed in')", [randomUUID(), email]),
    ]);
    const response = NextResponse.json({ user: { email: session.email, name: user.name, role: user.role }, csrf: session.csrf });
    response.cookies.set(SESSION_COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge });
    return response;
  } catch (error) {
    console.error("CMS login failed", error);
    return NextResponse.json({ error: "Admin sign-in is not configured. Check the database and CMS environment variables." }, { status: 503 });
  }
}

