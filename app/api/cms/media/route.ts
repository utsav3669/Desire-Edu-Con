import { NextResponse } from "next/server";
import { getAdminSession, mayManage } from "@/lib/cms/auth";
import { cmsSql } from "@/lib/cms/db";
import { mediaCategories } from "@/lib/cms/collections";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  if (!mayManage(session, "media", "read")) return NextResponse.json({ error: "You do not have permission to view media." }, { status: 403 });
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim().slice(0, 120) ?? "";
  const category = url.searchParams.get("category") ?? "all";
  const type = url.searchParams.get("type") ?? "all";
  const sort = url.searchParams.get("sort") === "alphabetical" ? "title ASC" : "created_at DESC";
  const limit = Math.max(1, Math.min(100, Number(url.searchParams.get("limit")) || 60));
  const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);
  const filters: string[] = [];
  const values: unknown[] = [];
  if (q) { values.push(`%${q}%`); filters.push(`(filename ILIKE $${values.length} OR title ILIKE $${values.length} OR alt_text ILIKE $${values.length})`); }
  if (category !== "all" && mediaCategories.includes(category)) { values.push(category); filters.push(`category = $${values.length}`); }
  if (type === "image") filters.push("mime_type LIKE 'image/%'");
  if (type === "video") filters.push("mime_type LIKE 'video/%'");
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  values.push(limit, offset);
  const sql = cmsSql();
  const [records, total] = await Promise.all([
    sql.query(`SELECT id, public_path AS "publicPath", filename, title, url, storage, category, mime_type AS "mimeType", file_size AS "fileSize", width, height, alt_text AS "altText", caption, description, creator, source_url AS "sourceUrl", license, license_url AS "licenseUrl", usage, created_at AS "createdAt" FROM cms_media_assets ${where} ORDER BY ${sort} LIMIT $${values.length - 1} OFFSET $${values.length}`, values),
    sql.query(`SELECT COUNT(*)::int AS total FROM cms_media_assets ${where}`, values.slice(0, values.length - 2)) as unknown as Promise<Array<{ total: number }>>,
  ]);
  return NextResponse.json({ records, total: total[0]?.total ?? 0, categories: mediaCategories, pagination: { limit, offset } });
}

