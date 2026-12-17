import { NextResponse } from "next/server";
import { cmsCollections } from "@/lib/cms/collections";
import { cmsSql, writeActivity } from "@/lib/cms/db";
import { revalidateCmsCollection } from "@/lib/cms/revalidate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "CMS database is not configured." }, { status: 503 });
  }

  const sql = cmsSql();
  const published: Array<{ collection: string; id: string; title: string }> = [];
  let removedSubmissions = 0;
  try {
    for (const { key } of cmsCollections) {
      const rows = await sql.query(
        `UPDATE cms_${key}
         SET status = 'published', scheduled_at = NULL, updated_at = NOW(), updated_by = 'scheduled-publisher'
         WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= NOW()
         RETURNING id, title`,
      ) as unknown as Array<{ id: string; title: string }>;
      if (rows.length) {
        published.push(...rows.map((row) => ({ collection: key, ...row })));
        await writeActivity({
          actor: "scheduled-publisher",
          action: "publish",
          collection: key,
          summary: `Published ${rows.length} scheduled record${rows.length === 1 ? "" : "s"}`,
        });
        revalidateCmsCollection(key);
      }
    }
    const configuredDays = Number(process.env.CMS_LEAD_RETENTION_DAYS) || 365;
    const retentionDays = Math.max(30, Math.min(3650, Math.trunc(configuredDays)));
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    for (const collection of ["enquiries", "appointments"] as const) {
      const [expired] = await sql.transaction((tx) => [
        tx.query(`WITH expired AS (SELECT id FROM cms_${collection} WHERE created_at < $1), revisions AS (DELETE FROM cms_content_revisions WHERE collection = $2 AND record_id IN (SELECT id FROM expired)) DELETE FROM cms_${collection} WHERE id IN (SELECT id FROM expired) RETURNING id`, [cutoff, collection]),
      ]);
      removedSubmissions += expired.length;
    }
    await sql.query("DELETE FROM cms_admin_sessions WHERE expires_at <= NOW()");
    await sql.query("DELETE FROM cms_login_attempts WHERE locked_until IS NULL AND window_started_at < NOW() - INTERVAL '1 day'");
    await sql.query("DELETE FROM cms_submission_limits WHERE window_started_at < NOW() - INTERVAL '1 day'");
    if (removedSubmissions) await writeActivity({ actor: "scheduled-publisher", action: "retention-cleanup", collection: "enquiries", summary: `Removed ${removedSubmissions} expired form submission${removedSubmissions === 1 ? "" : "s"}` });
    return NextResponse.json({ ok: true, publishedCount: published.length, published, removedSubmissions, retentionDays });
  } catch (error) {
    console.error("Scheduled CMS publishing failed.", error);
    return NextResponse.json({ error: "Scheduled publishing failed." }, { status: 500 });
  }
}
