import nextEnv from "@next/env";
import { createHmac, randomBytes } from "node:crypto";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const baseUrl = new URL(process.argv[2] || "http://localhost:3101");
const email = String(process.env.CMS_ADMIN_EMAIL || "").trim().toLowerCase();
if (!email) throw new Error("CMS_ADMIN_EMAIL is required for the local authentication check.");
if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") throw new Error("Run this command in an interactive terminal so the password is not echoed.");

function hiddenPrompt(label) {
  return new Promise((resolve, reject) => {
    process.stdout.write(label);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    let input = "";
    const onData = (chunk) => {
      for (const char of chunk.toString()) {
        if (char === "\u0003") { process.stdin.setRawMode(false); process.exit(130); }
        if (char === "\r" || char === "\n") {
          process.stdin.off("data", onData);
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write("\n");
          resolve(input);
          return;
        }
        if (char === "\u007f" || char === "\b") input = input.slice(0, -1);
        else if (char >= " ") input += char;
      }
    };
    process.stdin.on("data", onData);
    process.stdin.on("error", reject);
  });
}

const password = await hiddenPrompt("Admin password for local login check: ");
const cookieName = "desire_cms_session";
let cookie = "";
let csrf = "";
try {
  const rejected = await fetch(new URL("/api/admin/login", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: `${cryptoRandomInvalidPassword()}` }),
  });
  if (rejected.status !== 401) throw new Error(`Incorrect-password check expected 401; received ${rejected.status}.`);
  console.log("Incorrect-password rejection passed (401).");

  const login = await fetch(new URL("/api/admin/login", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (login.status !== 200) throw new Error(`Valid-password login expected 200; received ${login.status}.`);
  const loginBody = await login.json();
  if (String(loginBody?.user?.email || "").toLowerCase() !== email || !loginBody?.csrf) throw new Error("Login returned incomplete administrator session details.");
  csrf = loginBody.csrf;
  const setCookies = typeof login.headers.getSetCookie === "function" ? login.headers.getSetCookie() : [login.headers.get("set-cookie") || ""];
  const match = setCookies.map((value) => value.match(new RegExp(`${cookieName}=([^;]+)`))).find(Boolean);
  if (!match) throw new Error("Login did not issue the expected session cookie.");
  cookie = `${cookieName}=${match[1]}`;
  console.log("Valid-password login passed (200); session cookie issued.");

  const noSession = await fetch(new URL("/api/admin/session", baseUrl), { headers: { "Cache-Control": "no-store" } });
  if (noSession.status !== 401) throw new Error(`Unauthenticated session check expected 401; received ${noSession.status}.`);
  const unprotectedStats = await fetch(new URL("/api/cms/stats", baseUrl));
  if (unprotectedStats.status !== 401) throw new Error(`Unauthenticated protected-route check expected 401; received ${unprotectedStats.status}.`);
  console.log("Unauthenticated session and protected-route rejection passed (401).");

  const session = await fetch(new URL("/api/admin/session", baseUrl), { headers: { Cookie: cookie, "Cache-Control": "no-store" } });
  const sessionBody = await session.json();
  if (session.status !== 200 || sessionBody?.authenticated !== true || String(sessionBody?.user?.email || "").toLowerCase() !== email) throw new Error(`Session persistence check failed (status ${session.status}).`);
  console.log("Session persistence passed (200).");

  const protectedRoute = await fetch(new URL("/api/cms/stats", baseUrl), { headers: { Cookie: cookie } });
  if (protectedRoute.status !== 200) throw new Error(`Protected CMS route expected 200 with a session; received ${protectedRoute.status}.`);
  console.log("Protected CMS route passed (200 with session).");

  const encodedSession = match[1].split(".")[0];
  const expiredSession = { ...JSON.parse(Buffer.from(encodedSession, "base64url").toString("utf8")), expiresAt: Date.now() - 1_000 };
  const expiredPayload = Buffer.from(JSON.stringify(expiredSession)).toString("base64url");
  const expiredSignature = createHmac("sha256", process.env.CMS_SESSION_SECRET).update(expiredPayload).digest("base64url");
  const expiredResponse = await fetch(new URL("/api/admin/session", baseUrl), { headers: { Cookie: `${cookieName}=${expiredPayload}.${expiredSignature}`, "Cache-Control": "no-store" } });
  if (expiredResponse.status !== 401) throw new Error(`Expired-session check expected 401; received ${expiredResponse.status}.`);
  console.log("Expired-session rejection passed (401).");

  const logout = await fetch(new URL("/api/admin/logout", baseUrl), { method: "POST", headers: { Cookie: cookie, "x-cms-csrf": csrf } });
  if (logout.status !== 200) throw new Error(`Logout expected 200; received ${logout.status}.`);
  const afterLogout = await fetch(new URL("/api/admin/session", baseUrl), { headers: { Cookie: cookie, "Cache-Control": "no-store" } });
  if (afterLogout.status !== 401) throw new Error(`Revoked session expected 401; received ${afterLogout.status}.`);
  cookie = "";
  console.log("Logout and session revocation passed (200 then 401).");
} finally {
  if (cookie && csrf) {
    await fetch(new URL("/api/admin/logout", baseUrl), { method: "POST", headers: { Cookie: cookie, "x-cms-csrf": csrf } }).catch(() => {});
  }
}

function cryptoRandomInvalidPassword() {
  return `invalid-${randomBytes(24).toString("base64url")}`;
}
