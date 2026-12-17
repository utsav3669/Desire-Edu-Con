import { del } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getMutationSession, mayManage } from "@/lib/cms/auth";
import { cmsCollections, mediaCategories } from "@/lib/cms/collections";
import { cmsSql, writeActivity } from "@/lib/cms/db";
import { CmsRequestError, readJsonObject } from "@/lib/cms/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getMutationSession(request);
  if (!session) return NextResponse.json({ error: "Sign-in or session verification required." }, { status: 401 });
  if (!mayManage(session, "media", "write")) return NextResponse.json({ error: "You do not have permission to edit media." }, { status: 403 });
  let body: Record<string, unknown>;
  try { body = await readJsonObject(request, 32_000); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid request." }, { status: error instanceof CmsRequestError ? error.status : 400 }); }
  const title = String(body.title ?? "").trim().slice(0, 180);
  const category = String(body.category ?? "Other");
  if (!title || !mediaCategories.includes(category)) return NextResponse.json({ error: "Enter a title and choose a media category." }, { status: 400 });
  const sql = cmsSql();
  const rows = await sql.query(
    `UPDATE cms_media_assets SET title=$2, category=$3, alt_text=$4, caption=$5, description=$6, creator=$7, source_url=$8, license=$9, license_url=$10, updated_at=NOW()
     WHERE id=$1 RETURNING filename`,
    [params.id, title, category, String(body.altText ?? "").slice(0, 500), String(body.caption ?? "").slice(0, 500), String(body.description ?? "").slice(0, 2000), String(body.creator ?? "").slice(0, 180), String(body.sourceUrl ?? "").slice(0, 1000), String(body.license ?? "").slice(0, 180), String(body.licenseUrl ?? "").slice(0, 1000)],
  ) as unknown as Array<{ filename: string }>;
  if (!rows[0]) return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  await writeActivity({ actor: session.email, action: "media-update", collection: "media", recordId: params.id, summary: `Updated ${rows[0].filename} metadata` });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const session = await getMutationSession(request);
  if (!session) return NextResponse.json({ error: "Sign-in or session verification required." }, { status: 401 });
  if (!mayManage(session, "media", "delete")) return NextResponse.json({ error: "You do not have permission to delete media." }, { status: 403 });
  const sql = cmsSql();
  const assets = await sql.query("SELECT public_path, url, filename, storage, usage FROM cms_media_assets WHERE id=$1 LIMIT 1", [params.id]) as unknown as Array<{ public_path: string; url: string; filename: string; storage: string; usage: string[] }>;
  const asset = assets[0];
  if (!asset) return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  if (asset.storage === "public") return NextResponse.json({ error: "This asset belongs to the deployed public/ directory. Remove it through a reviewed code change so existing references stay intact." }, { status: 409 });
  if (asset.usage?.length) return NextResponse.json({ error: `This asset is referenced by ${asset.usage.length} current source file(s). Replace those references before deleting it.` }, { status: 409 });
  for (const { key } of cmsCollections) {
    const table = `cms_${key}`;
    const used = await sql.query(`SELECT EXISTS (SELECT 1 FROM ${table} WHERE data::text ILIKE $1 OR data::text ILIKE $2) AS used`, [`%${asset.url}%`, `%${asset.public_path}%`]) as unknown as Array<{ used: boolean }>;
    if (used[0]?.used) return NextResponse.json({ error: "This asset is still selected in published CMS content. Replace it before deleting the file." }, { status: 409 });
  }
  try { await del(asset.url); } catch (error) { console.error("Blob deletion failed", error); return NextResponse.json({ error: "The stored file could not be deleted." }, { status: 502 }); }
  await sql.query("DELETE FROM cms_media_assets WHERE id=$1", [params.id]);
  await writeActivity({ actor: session.email, action: "media-delete", collection: "media", recordId: params.id, summary: `Deleted ${asset.filename}` });
  return NextResponse.json({ ok: true });
}

