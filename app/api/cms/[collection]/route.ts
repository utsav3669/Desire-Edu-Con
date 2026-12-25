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
function slug(value: unknown) { return String(value ?? "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 140) || null; }
function normalizeRecord(body: Record<string, unknown>) {
  const title = String(body.title ?? "").trim().slice(0, 180);
  const status = String(body.status ?? "draft");
  const position = Number.isFinite(Number(body.position)) ? Math.trunc(Number(body.position)) : 0;
  const data = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data as Record<string, unknown> : {};
  if (!title) throw new Error("A title is required.");
  if (!["draft", "published", "scheduled", "archived"].includes(status)) throw new Error("Choose a valid publishing status.");
  if (JSON.stringify(data).length > 300_000) throw new Error("This content record is too large.");
  const scheduledAt = status === "scheduled" && body.scheduledAt ? new Date(String(body.scheduledAt)) : null;
  if (status === "scheduled" && (!scheduledAt || Number.isNaN(scheduledAt.getTime()))) throw new Error("Scheduled content needs a valid publication date.");
  return { title, slug: slug(body.slug || title), status, position, scheduledAt, data };
}

export async function GET(request: Request, { params }: { params: { collection: string } }) {
  const session = await getAdminSession();
  if (!session) return error("Sign-in required.", 401);
  if (!mayManage(session, params.collection, "read")) return error("You do not have permission to view this module.", 403);
  const table = tableForCollection(params.collection);
  if (!table) return error("Unknown CMS module.", 404);
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim().slice(0, 120) ?? "";
  const status = url.searchParams.get("status") ?? "all";
  const sort = url.searchParams.get("sort") ?? "updated";
  const limit = Math.max(1, Math.min(100, Number(url.searchParams.get("limit")) || 50));
  const offset = Math.max(0, Math.min(100_000, Number(url.searchParams.get("offset")) || 0));
  const orderBy = sort === "alphabetical" ? "title ASC" : sort === "position" ? "position ASC, title ASC" : "updated_at DESC";
  const statusFilter = status === "all" ? "" : " AND status = $3";
  const paramsList: unknown[] = query ? [`%${query}%`, limit, offset] : [limit, offset];
  if (statusFilter) paramsList.push(status);
  const whereSearch = query ? "(title ILIKE $1 OR COALESCE(slug, '') ILIKE $1 OR data::text ILIKE $1)" : "TRUE";
  const limitPos = query ? 2 : 1;
  const offsetPos = query ? 3 : 2;
  const statusPos = statusFilter ? `$${paramsList.length}` : "";
  const sql = cmsSql();
  const rows = await sql.query(
    `SELECT id, title, slug, status, position, scheduled_at AS "scheduledAt", data, created_by AS "createdBy", updated_by AS "updatedBy", created_at AS "createdAt", updated_at AS "updatedAt"
     FROM ${table} WHERE ${whereSearch}${statusFilter.replace("$3", statusPos)} ORDER BY ${orderBy} LIMIT $${limitPos} OFFSET $${offsetPos}`,
    paramsList,
  );
  return NextResponse.json({ records: rows, pagination: { limit, offset, hasMore: rows.length === limit } });
}

export async function POST(request: Request, { params }: { params: { collection: string } }) {
  const session = await getMutationSession(request);
  if (!session) return error("Sign-in required.", 401);
  if (!mayManage(session, params.collection, "write")) return error("You do not have permission to edit this module.", 403);
  const table = tableForCollection(params.collection);
  if (!table) return error("Unknown CMS module.", 404);
  let record;
  try { record = normalizeRecord(await readJsonObject(request)); validateCmsRecord(params.collection, record.slug, record.data, record.status); } catch (e) { return error(e instanceof Error ? e.message : "Invalid record.", e instanceof CmsRequestError ? e.status : 400); }
  const id = randomUUID();
  try {
    const sql = cmsSql();
    await sql.transaction((tx) => [
      tx.query(`INSERT INTO ${table} (id, title, slug, status, position, scheduled_at, data, created_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $8)`, [id, record.title, record.slug, record.status, record.position, record.scheduledAt, JSON.stringify(record.data), session.email]),
      tx.query("INSERT INTO cms_content_revisions (id, collection, record_id, previous_version, new_version, changed_by) VALUES ($1, $2, $3, '{}'::jsonb, $4::jsonb, $5)", [randomUUID(), params.collection, id, JSON.stringify(record), session.email]),
      tx.query("INSERT INTO cms_activity_logs (id, actor, action, collection, record_id, summary) VALUES ($1, $2, 'create', $3, $4, $5)", [randomUUID(), session.email, params.collection, id, `Created ${record.title}`]),
    ]);
    revalidateCmsCollection(params.collection);
    return NextResponse.json({ record: { id, ...record } }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error && e.message.toLowerCase().includes("unique") ? "That slug is already in use." : "The record could not be saved.";
    return error(message, message.includes("slug") ? 409 : 500);
  }
}

