import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession, getMutationSession, mayManage } from "@/lib/cms/auth";
import { tableForCollection } from "@/lib/cms/collections";
import { cmsSql } from "@/lib/cms/db";
import { revalidateCmsCollection } from "@/lib/cms/revalidate";
import { CmsRequestError, readJsonObject } from "@/lib/cms/request";
import { validateCmsRecord } from "@/lib/cms/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function error(message: string, status = 400) { return NextResponse.json({ error: message }, { status }); }
function normalizeRecord(body: Record<string, unknown>) {
  const title = String(body.title ?? "").trim().slice(0, 180);
  const status = String(body.status ?? "draft");
  const position = Number.isFinite(Number(body.position)) ? Math.trunc(Number(body.position)) : 0;
  const data = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data as Record<string, unknown> : {};
  if (!title) throw new Error("A title is required.");
  if (!["draft", "published", "scheduled", "archived"].includes(status)) throw new Error("Choose a valid publishing status.");
  if (JSON.stringify(data).length > 300_000) throw new Error("This content record is too large.");
  const slug = String(body.slug ?? title).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 140) || null;
  const scheduledAt = status === "scheduled" && body.scheduledAt ? new Date(String(body.scheduledAt)) : null;
  if (status === "scheduled" && (!scheduledAt || Number.isNaN(scheduledAt.getTime()))) throw new Error("Scheduled content needs a valid publication date.");
  return { title, slug, status, position, scheduledAt, data };
}

export async function GET(_request: Request, { params }: { params: { collection: string; id: string } }) {
  const session = await getAdminSession();
  if (!session) return error("Sign-in required.", 401);
  if (!mayManage(session, params.collection, "read")) return error("You do not have permission to view this module.", 403);
  const table = tableForCollection(params.collection);
  if (!table) return error("Unknown CMS module.", 404);
  const sql = cmsSql();
  const [records, revisions] = await Promise.all([
    sql.query(`SELECT id, title, slug, status, position, scheduled_at AS "scheduledAt", data, updated_at AS "updatedAt" FROM ${table} WHERE id = $1 LIMIT 1`, [params.id]),
    sql.query("SELECT id, previous_version AS previous, new_version AS current, changed_by AS actor, created_at AS date FROM cms_content_revisions WHERE collection = $1 AND record_id = $2 ORDER BY created_at DESC LIMIT 30", [params.collection, params.id]),
  ]);
  if (!records[0]) return error("Record not found.", 404);
  return NextResponse.json({ record: records[0], revisions });
}

export async function PATCH(request: Request, { params }: { params: { collection: string; id: string } }) {
  const session = await getMutationSession(request);
  if (!session) return error("Sign-in required.", 401);
  if (!mayManage(session, params.collection, "write")) return error("You do not have permission to edit this module.", 403);
  const table = tableForCollection(params.collection);
  if (!table) return error("Unknown CMS module.", 404);
  let record;
  try { record = normalizeRecord(await readJsonObject(request)); validateCmsRecord(params.collection, record.slug, record.data, record.status); } catch (e) { return error(e instanceof Error ? e.message : "Invalid record.", e instanceof CmsRequestError ? e.status : 400); }
  const sql = cmsSql();
  try {
    const [updated] = await sql.query(
      `WITH old AS MATERIALIZED (
         SELECT id, title, slug, status, position, scheduled_at, data FROM ${table} WHERE id = $1
       ), updated AS (
         UPDATE ${table} SET title = $2, slug = $3, status = $4, position = $5, scheduled_at = $6,
           data = $7::jsonb, updated_by = $8, updated_at = NOW()
         WHERE id = $1
         RETURNING id, title, slug, status, position, scheduled_at AS "scheduledAt", data, updated_at AS "updatedAt"
       ), revision AS (
         INSERT INTO cms_content_revisions (id, collection, record_id, previous_version, new_version, changed_by)
         SELECT $9, $10, updated.id,
           jsonb_build_object('id', old.id, 'title', old.title, 'slug', old.slug, 'status', old.status, 'position', old.position, 'scheduledAt', old.scheduled_at, 'data', old.data),
           $11::jsonb, $12 FROM old JOIN updated ON old.id = updated.id RETURNING id
       ), activity AS (
         INSERT INTO cms_activity_logs (id, actor, action, collection, record_id, summary)
         SELECT $13, $12, CASE WHEN old.status <> updated.status THEN updated.status ELSE 'update' END, $10, updated.id, $14
         FROM old JOIN updated ON old.id = updated.id RETURNING id
       )
       SELECT updated.* FROM updated JOIN revision ON TRUE JOIN activity ON TRUE`,
      [params.id, record.title, record.slug, record.status, record.position, record.scheduledAt, JSON.stringify(record.data), session.email, randomUUID(), params.collection, JSON.stringify(record), session.email, randomUUID(), `Updated ${record.title}`],
    ) as unknown as Array<Record<string, unknown>>;
    if (!updated) return error("Record not found.", 404);
    revalidateCmsCollection(params.collection);
    const response = NextResponse.json({ record: updated });
    response.headers.set("x-cms-content-updated", "true");
    return response;
  } catch (e) {
    const message = e instanceof Error && e.message.toLowerCase().includes("unique") ? "That slug is already in use." : "The record could not be saved.";
    return error(message, message.includes("slug") ? 409 : 500);
  }
}

export async function DELETE(request: Request, { params }: { params: { collection: string; id: string } }) {
  const session = await getMutationSession(request);
  if (!session) return error("Sign-in required.", 401);
  if (!mayManage(session, params.collection, "delete")) return error("You do not have permission to delete from this module.", 403);
  const table = tableForCollection(params.collection);
  if (!table) return error("Unknown CMS module.", 404);
  const sql = cmsSql();
  if (params.collection === "navigation") {
    const [existing] = await sql.query("SELECT slug FROM cms_navigation WHERE id = $1 LIMIT 1", [params.id]) as unknown as Array<{ slug: string | null }>;
    if (existing?.slug === "main") return error("The primary navigation cannot be deleted.", 409);
  }
  const deleted = await sql.query(
    `WITH removed AS (DELETE FROM ${table} WHERE id = $1 RETURNING id, title),
     revisions AS (DELETE FROM cms_content_revisions WHERE collection = $2 AND record_id = $1)
     INSERT INTO cms_activity_logs (id, actor, action, collection, record_id, summary)
     SELECT $3, $4, 'delete', $2, removed.id, $5 FROM removed RETURNING record_id`,
    [params.id, params.collection, randomUUID(), session.email, "Deleted CMS record"],
  ) as unknown as Array<{ record_id: string }>;
  if (!deleted[0]) return error("Record not found.", 404);
  revalidateCmsCollection(params.collection);
  return NextResponse.json({ ok: true });
}

