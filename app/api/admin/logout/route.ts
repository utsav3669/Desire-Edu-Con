import { NextResponse } from "next/server";
import { getMutationSession, sessionIdHash, SESSION_COOKIE } from "@/lib/cms/auth";
import { cmsSql, writeActivity } from "@/lib/cms/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getMutationSession(request);
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  try {
    await cmsSql().query("DELETE FROM cms_admin_sessions WHERE session_id_hash = $1", [sessionIdHash(session.sessionId)]);
    await writeActivity({ actor: session.email, action: "logout", summary: "Administrator signed out" });
  } catch {}
  return response;
}

