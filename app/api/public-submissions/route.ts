import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { cmsSql } from "@/lib/cms/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clean = (value: unknown, max: number) => String(value ?? "").trim().replace(/[\u0000-\u001f]/g, "").slice(0, max);
const invalid = (message: string, status = 400) => NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
const appointmentTimes = new Set(["10:00 AM–12:00 PM", "1:00 PM–3:00 PM", "3:00 PM–5:00 PM"]);

export async function POST(request: Request) {
  if (request.headers.get("content-length") && Number(request.headers.get("content-length")) > 12_000) return invalid("The submission is too large.", 413);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return invalid("This submission could not be accepted.", 403);
  if (!process.env.DATABASE_URL) return invalid("Online submissions are not configured yet.", 503);

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 12_000) return invalid("The submission is too large.", 413);
    body = JSON.parse(raw) as Record<string, unknown>;
  }
  catch { return invalid("Enter the requested details and try again."); }
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });

  const kind = body.kind === "appointment" ? "appointment" : body.kind === "enquiry" ? "enquiry" : "";
  const name = clean(body.name, 120);
  const mobile = clean(body.mobile, 40);
  const email = clean(body.email, 254).toLowerCase();
  const consent = body.consent === true;
  if (!kind || name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || mobile.replace(/[^0-9]/g, "").length < 7 || !consent) {
    return invalid("Check your name, email, mobile number, and consent before sending.");
  }

  const data: Record<string, unknown> = {
    requestType: kind,
    leadStatus: "new",
    name,
    mobile,
    email,
    consent,
    consentAt: new Date().toISOString(),
    consentVersion: "privacy-policy-2026-12",
    sourcePath: clean(body.sourcePath, 180) || "/contact",
  };
  if (kind === "enquiry") {
    if (body.formVariant === "counselling-modal") {
      const highestQualification = clean(body.highestQualification, 120);
      const gpaPercentage = clean(body.gpaPercentage, 80);
      const destination = clean(body.destination, 100);
      const message = clean(body.message, 2000);
      if (!highestQualification || !gpaPercentage) return invalid("Choose your highest qualification and enter your GPA or percentage.");
      data.highestQualification = highestQualification;
      data.gpaPercentage = gpaPercentage;
      if (destination) data.destination = destination;
      if (message) data.message = message;
    } else {
      data.destination = clean(body.destination, 100);
      data.studyLevel = clean(body.studyLevel, 80);
      data.intake = clean(body.intake, 100);
      if (!data.destination || !data.studyLevel || !data.intake) return invalid("Choose a destination and study level, and enter an intended intake.");
    }
  } else {
    data.appointmentType = clean(body.appointmentType, 80);
    data.preferredDate = clean(body.preferredDate, 10);
    data.preferredTime = clean(body.preferredTime, 50);
    const date = String(data.preferredDate);
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    if (!/^(student|family) counselling$/i.test(String(data.appointmentType)) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date || !appointmentTimes.has(String(data.preferredTime))) {
      return invalid("Choose a valid appointment type, future date, and time window.");
    }
    if (date < new Date().toISOString().slice(0, 10)) return invalid("Choose today or a future date.");
  }

  const secret = process.env.CMS_SESSION_SECRET;
  if (!secret || secret.length < 32) return invalid("Online submissions are not configured yet.", 503);
  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHmac("sha256", secret).update(address).digest("hex");
  const sql = cmsSql();
  try {
    const limitRows = await sql.query(
      `INSERT INTO cms_submission_limits (ip_hash, attempts, window_started_at)
       VALUES ($1, 1, NOW())
       ON CONFLICT (ip_hash) DO UPDATE SET
         attempts = CASE WHEN cms_submission_limits.window_started_at < NOW() - INTERVAL '1 hour' THEN 1 ELSE cms_submission_limits.attempts + 1 END,
         window_started_at = CASE WHEN cms_submission_limits.window_started_at < NOW() - INTERVAL '1 hour' THEN NOW() ELSE cms_submission_limits.window_started_at END
       RETURNING attempts`,
      [ipHash],
    ) as unknown as Array<{ attempts: number }>;
    if (Number(limitRows[0]?.attempts ?? 0) > 5) return invalid("Too many requests have been sent. Try again later or contact Desire directly.", 429);

    const collection = kind === "appointment" ? "appointments" : "enquiries";
    const id = randomUUID();
    const title = `${name} — ${kind === "appointment" ? "appointment request" : "study enquiry"}`;
    const record = { title, slug: null, status: "published", position: 0, data };
    await sql.transaction((tx) => [
      tx.query(`INSERT INTO cms_${collection} (id, title, slug, status, position, data, created_by, updated_by) VALUES ($1, $2, NULL, 'published', 0, $3::jsonb, 'public-form', 'public-form')`, [id, title, JSON.stringify(data)]),
      tx.query("INSERT INTO cms_content_revisions (id, collection, record_id, previous_version, new_version, changed_by) VALUES ($1, $2, $3, '{}'::jsonb, $4::jsonb, 'public-form')", [randomUUID(), collection, id, JSON.stringify(record)]),
      tx.query("INSERT INTO cms_activity_logs (id, actor, action, collection, record_id, summary) VALUES ($1, 'public-form', 'submission', $2, $3, $4)", [randomUUID(), collection, id, `Received a new ${kind} submission`]),
    ]);
    return NextResponse.json({ ok: true, reference: id }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Public form submission could not be saved.", error);
    return invalid("Your request could not be saved. Please contact Desire directly.", 500);
  }
}
