import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") throw new Error("Run this command in an interactive terminal so the password is not echoed.");

function hiddenPrompt(label) {
  return new Promise((resolve, reject) => {
    process.stdout.write(label);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    let input = "";
    const onData = (chunk) => {
      const char = chunk.toString();
      if (char === "\u0003") { process.stdin.setRawMode(false); process.exit(130); }
      if (char === "\r" || char === "\n") {
        process.stdin.off("data", onData);
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdout.write("\n");
        resolve(input);
      } else if (char === "\u007f" || char === "\b") input = input.slice(0, -1);
      else if (char >= " ") input += char;
    };
    process.stdin.on("data", onData);
    process.stdin.on("error", reject);
  });
}

const password = await hiddenPrompt("New Super Admin password: ");
if (password.length < 14) throw new Error("Use a password with at least 14 characters.");
const confirm = await hiddenPrompt("Confirm password: ");
if (password !== confirm) throw new Error("Passwords do not match.");
const salt = randomBytes(16);
const hash = await scrypt(password, salt, 64);
const filename = path.join(process.cwd(), ".env.local");
let envText = "";
try { envText = await readFile(filename, "utf8"); } catch {}
const line = `CMS_ADMIN_PASSWORD_HASH="${salt.toString("hex")}:${hash.toString("hex")}"`;
const expression = /^\s*CMS_ADMIN_PASSWORD_HASH\s*=.*$/m;
envText = expression.test(envText) ? envText.replace(expression, line) : `${envText.trimEnd()}${envText.trim() ? "\n" : ""}${line}\n`;
await writeFile(filename, envText, { encoding: "utf8", mode: 0o600 });
console.log("CMS_ADMIN_PASSWORD_HASH was saved to the ignored .env.local file. The password and hash were not printed.");

