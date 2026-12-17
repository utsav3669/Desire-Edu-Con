export class CmsRequestError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
    this.name = "CmsRequestError";
  }
}

export async function readJsonObject(request: Request, maxBytes = 512_000): Promise<Record<string, unknown>> {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > maxBytes) throw new CmsRequestError("The request is too large.", 413);

  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > maxBytes) throw new CmsRequestError("The request is too large.", 413);
  let value: unknown;
  try { value = JSON.parse(raw); } catch { throw new CmsRequestError("The request body must be valid JSON."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new CmsRequestError("The request body must be a JSON object.");
  return value as Record<string, unknown>;
}
