import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const filename = path.join(process.cwd(), ".env.local");
let source = "";
try { source = await readFile(filename, "utf8"); } catch {}

function currentValue(key) {
  const line = source.split(/\r?\n/).find((item) => item.trimStart().startsWith(`${key}=`));
  if (!line) return "";
  const raw = line.slice(line.indexOf("=") + 1).trim();
  if (raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"')) {
    try { return JSON.parse(raw); } catch { return raw.slice(1, -1); }
  }
  if (raw.length >= 2 && raw.startsWith("'") && raw.endsWith("'")) return raw.slice(1, -1);
  return raw;
}

function setValue(key, value) {
  const line = `${key}=${JSON.stringify(value)}`;
  const expression = new RegExp(`^\\s*${key}\\s*=.*$`, "m");
  source = expression.test(source) ? source.replace(expression, line) : `${source.trimEnd()}${source.trim() ? "\n" : ""}${line}\n`;
}

if (!currentValue("DATABASE_URL")) throw new Error("Add the Neon connection string to DATABASE_URL in .env.local first.");

const missingSecrets = [];
if (currentValue("CMS_SESSION_SECRET").length < 32) {
  setValue("CMS_SESSION_SECRET", randomBytes(48).toString("base64url"));
  missingSecrets.push("session");
}
if (currentValue("CRON_SECRET").length < 32) {
  setValue("CRON_SECRET", randomBytes(48).toString("base64url"));
  missingSecrets.push("cron");
}
if (!currentValue("CMS_ADMIN_EMAIL")) setValue("CMS_ADMIN_EMAIL", "admin@desireedunepal.com");
if (!currentValue("CMS_ADMIN_NAME")) setValue("CMS_ADMIN_NAME", "Desire Super Admin");

await writeFile(filename, source.endsWith("\n") ? source : `${source}\n`, { encoding: "utf8", mode: 0o600 });
console.log(`Local CMS environment is ready. ${missingSecrets.length ? `Generated missing ${missingSecrets.join(" and ")} secret${missingSecrets.length === 1 ? "" : "s"}.` : "Existing secrets were kept."} No secret values were printed.`);
