import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL || !process.env.CMS_SESSION_SECRET || process.env.CMS_SESSION_SECRET.length < 32) {
    return NextResponse.json({ authenticated: false, error: "Admin storage is not configured yet. Add DATABASE_URL and a CMS_SESSION_SECRET of at least 32 characters, then run the CMS setup steps." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ authenticated: true, csrf: session.csrf, user: { email: session.email, name: session.name, role: session.role } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("CMS session initialization failed", error);
    return NextResponse.json({ authenticated: false, error: "Admin storage is temporarily unavailable. Check the database connection and CMS schema." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

