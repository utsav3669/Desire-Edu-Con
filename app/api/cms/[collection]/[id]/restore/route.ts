import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getMutationSession, mayManage } from "@/lib/cms/auth";
import { tableForCollection } from "@/lib/cms/collections";
import { cmsSql, writeActivity } from "@/lib/cms/db";
import { revalidateCmsCollection } from "@/lib/cms/revalidate";
import { CmsRequestError, readJsonObject } from "@/lib/cms/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { collection: string; id: string } }) {
  const session = await getMutationSession(request);
  if (!session) return NextResponse.json({ error: "Sign-in or session verification required." }, { status: 401 });
  if (!mayManage(session, params.collection, "write")) return NextResponse.json({ error: "You do not have permission to restore this record." }, { status: 403 });
  const table = tableForCollection(params.collection);
  if (!table) return NextResponse.json({ error: "Unknown CMS module." }, { status: 404 });
  let revisionId: unknown;
  try { revisionId = (await readJsonObject(request, 16_000)).revisionId; }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid request." }, { status: error instanceof CmsRequestError ? error.status : 400 }); }
  const sql = cmsSql();
  const [revisions, currentRows] = await Promise.all([
    sql.query("SELECT new_version FROM cms_content_revisions WHERE id=$1 AND collection=$2 AND record_id=$3 LIMIT 1", [String(revisionId), params.collection, params.id]) as unknown as Promise<Array<{ new_version: Record<string, unknown> }>>,
    sql.query(`SELECT title, slug, status, position, scheduled_at, data FROM ${table} WHERE id=$1 LIMIT 1`, [params.id]) as unknown as Promise<Array<{ title: string; slug: string | null; status: string; position: number; scheduled_at: Date | null; data: Record<string, unknown> }>>,
  ]);
  const current = currentRows[0];
  const target = revisions[0]?.new_version as { title?: unknown; slug?: unknown; status?: unknown; position?: unknown; scheduledAt?: unknown; scheduled_at?: unknown; data?: unknown } | undefined;
  if (!current || !target) return NextResponse.json({ error: "The requested revision could not be found." }, { status: 404 });
  const title = String(target.title ?? "").slice(0, 180);
  const slug = target.slug ? String(target.slug).slice(0, 140) : null;
  const status = ["draft", "published", "scheduled", "archived"].includes(String(target.status)) ? String(target.status) : "draft";
  const position = Number(target.position) || 0;
  const scheduled = target.scheduledAt ?? target.scheduled_at ?? null;
  const next = { title, slug, status, position, scheduledAt: scheduled, data: target.data && typeof target.data === "object" ? target.data : {} };
  await sql.transaction((tx) => [
    tx.query(`UPDATE ${table} SET title=$2, slug=$3, status=$4, position=$5, scheduled_at=$6, data=$7::jsonb, updated_by=$8, updated_at=NOW() WHERE id=$1`, [params.id, title, slug, status, position, scheduled, JSON.stringify(next.data), session.email]),
    tx.query("INSERT INTO cms_content_revisions (id, collection, record_id, previous_version, new_version, changed_by) VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6)", [randomUUID(), params.collection, params.id, JSON.stringify(current), JSON.stringify(next), session.email]),
    tx.query("INSERT INTO cms_activity_logs (id, actor, action, collection, record_id, summary) VALUES ($1, $2, 'restore', $3, $4, $5)", [randomUUID(), session.email, params.collection, params.id, `Restored an earlier version of ${title}`]),
  ]);
  revalidateCmsCollection(params.collection);
  return NextResponse.json({ ok: true });
}

