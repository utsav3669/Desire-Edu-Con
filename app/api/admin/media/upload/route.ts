import { randomUUID } from "node:crypto";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAdminSession, mayManage } from "@/lib/cms/auth";
import { mediaCategories } from "@/lib/cms/collections";
import { cmsSql, writeActivity } from "@/lib/cms/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type UploadMetadata = { csrf?: string; title?: string; category?: string; altText?: string; caption?: string; description?: string };
const typesByExtension: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4" };
const clean = (value: unknown, max: number, fallback = "") => String(value ?? fallback).trim().replace(/[\u0000-\u001f]/g, "").slice(0, max);

function parseMetadata(value: string | null): UploadMetadata {
  if (!value) return {};
  try { return JSON.parse(value) as UploadMetadata; } catch { return {}; }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const session = await getAdminSession();
        const metadata = parseMetadata(clientPayload);
        if (!session || !metadata.csrf || metadata.csrf !== session.csrf) throw new Error("Sign-in or request verification required.");
        if (!mayManage(session, "media", "write")) throw new Error("You do not have permission to upload media.");
        const filename = pathname.split("/").pop() ?? "";
        const extension = filename.split(".").pop()?.toLowerCase() ?? "";
        const contentType = typesByExtension[extension];
        if (!contentType) throw new Error("Use a JPG, PNG, WebP image, or MP4 video.");
        const category = mediaCategories.includes(String(metadata.category)) ? String(metadata.category) : "Other";
        const safeMetadata = {
          actor: session.email,
          title: clean(metadata.title, 180, filename.replace(/\.[^.]+$/, "")) || filename,
          category,
          altText: clean(metadata.altText, 500),
          caption: clean(metadata.caption, 500),
          description: clean(metadata.description, 2000),
          contentType,
        };
        return {
          allowedContentTypes: [contentType],
          maximumSizeInBytes: contentType === "video/mp4" ? 150 * 1024 * 1024 : 15 * 1024 * 1024,
          addRandomSuffix: true,
          validUntil: Date.now() + 5 * 60 * 1000,
          tokenPayload: JSON.stringify(safeMetadata),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const metadata = JSON.parse(tokenPayload ?? "{}") as UploadMetadata & { actor?: string; contentType?: string };
        const filename = blob.pathname.split("/").pop() ?? "uploaded-file";
        const sql = cmsSql();
        await sql.query(
          `INSERT INTO cms_media_assets (id, public_path, filename, title, url, storage, category, mime_type, file_size, alt_text, caption, description, created_by)
           VALUES ($1, $2, $3, $4, $5, 'blob', $6, $7, 0, $8, $9, $10, $11)
           ON CONFLICT (public_path) DO NOTHING`,
          [randomUUID(), blob.pathname, filename, clean(metadata.title, 180, filename), blob.url, metadata.category ?? "Other", blob.contentType || metadata.contentType || "application/octet-stream", metadata.altText ?? "", metadata.caption ?? "", metadata.description ?? "", metadata.actor ?? "unknown"],
        );
        await writeActivity({ actor: metadata.actor ?? "unknown", action: "media-upload", collection: "media", summary: `Uploaded ${filename}` });
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The upload could not be processed.";
    const status = /sign-in|request verification/i.test(message) ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

