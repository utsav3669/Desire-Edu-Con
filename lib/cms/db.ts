import "server-only";
import { randomUUID } from "node:crypto";
import { neon, neonConfig, type NeonQueryFunction } from "@neondatabase/serverless";

const DATABASE_REQUEST_TIMEOUT_MS = 5_000;
const fetchWithDatabaseTimeout = globalThis.fetch.bind(globalThis);

neonConfig.fetchFunction = async (input: RequestInfo | URL, init?: RequestInit) => {
  const controller = new AbortController();
  const upstreamSignal = init?.signal;
  const abortFromUpstream = () => controller.abort(upstreamSignal?.reason);
  if (upstreamSignal?.aborted) abortFromUpstream();
  else upstreamSignal?.addEventListener("abort", abortFromUpstream, { once: true });

  const timeout = setTimeout(() => controller.abort(new DOMException("CMS database request timed out.", "TimeoutError")), DATABASE_REQUEST_TIMEOUT_MS);
  try {
    return await fetchWithDatabaseTimeout(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
    upstreamSignal?.removeEventListener("abort", abortFromUpstream);
  }
};

let cachedConnectionString = "";
let cachedSql: NeonQueryFunction<false, false> | null = null;

export function cmsSql() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("CMS database is not configured. Set DATABASE_URL.");
  if (!cachedSql || cachedConnectionString !== connectionString) {
    cachedConnectionString = connectionString;
    cachedSql = neon(connectionString);
  }
  return cachedSql;
}

export async function writeActivity(input: {
  actor: string;
  action: string;
  collection?: string;
  recordId?: string;
  summary: string;
}) {
  const sql = cmsSql();
  await sql.query(
    "INSERT INTO cms_activity_logs (id, actor, action, collection, record_id, summary) VALUES ($1, $2, $3, $4, $5, $6)",
    [randomUUID(), input.actor, input.action, input.collection ?? null, input.recordId ?? null, input.summary.slice(0, 240)],
  );
}

