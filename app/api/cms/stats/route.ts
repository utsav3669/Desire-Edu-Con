import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/cms/auth";
import { cmsCollections } from "@/lib/cms/collections";
import { cmsSql } from "@/lib/cms/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  const sql = cmsSql();
  const [counts, media, activity, recent, submissions] = await Promise.all([
    sql.query(cmsCollections.map(({ key }) => `SELECT '${key}' AS collection, COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status = 'published')::int AS published, COUNT(*) FILTER (WHERE status = 'draft')::int AS draft, COUNT(*) FILTER (WHERE status = 'scheduled')::int AS scheduled FROM cms_${key}`).join(" UNION ALL ")) as unknown as Promise<Array<{ collection: string; total: number; published: number; draft: number; scheduled: number }>>,
    sql.query("SELECT COUNT(*)::int AS total FROM cms_media_assets") as unknown as Promise<Array<{ total: number }>>,
    sql.query("SELECT id, actor, action, collection, summary, created_at AS date FROM cms_activity_logs ORDER BY created_at DESC LIMIT 8"),
    sql.query("SELECT collection, id, title, status, updated_at AS date FROM (" + ["pages", "blogPosts", "destinations", "services", "team"].map((collection) => `SELECT '${collection}' AS collection, id, title, status, updated_at FROM cms_${collection}`).join(" UNION ALL ") + ") AS recent_content ORDER BY updated_at DESC LIMIT 8"),
    sql.query("SELECT (SELECT COUNT(*)::int FROM cms_enquiries WHERE data->>'leadStatus' = 'new') AS enquiries, (SELECT COUNT(*)::int FROM cms_appointments WHERE data->>'leadStatus' = 'new') AS appointments"),
  ]);
  const byCollection = Object.fromEntries(counts.map((row) => [row.collection, row]));
  return NextResponse.json({
    totals: {
      publishedPages: (byCollection.pages?.published ?? 0) + (byCollection.homepage?.published ?? 0),
      draftPages: (byCollection.pages?.draft ?? 0) + (byCollection.homepage?.draft ?? 0),
      blogArticles: byCollection.blogPosts?.total ?? 0,
      destinations: byCollection.destinations?.total ?? 0,
      universities: byCollection.universities?.total ?? 0,
      courses: byCollection.courses?.total ?? 0,
      scholarships: byCollection.scholarships?.total ?? 0,
      teamMembers: byCollection.team?.total ?? 0,
      testimonials: byCollection.testimonials?.total ?? 0,
      mediaFiles: media[0]?.total ?? 0,
      pendingEnquiries: Number(submissions[0]?.enquiries ?? 0),
      pendingAppointments: Number(submissions[0]?.appointments ?? 0),
    },
    counts: byCollection,
    activity,
    recentlyUpdated: recent,
  });
}

