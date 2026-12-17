import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") throw new Error("Run this command in an interactive terminal so the token is not echoed.");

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

const token = (await hiddenPrompt("Vercel Blob read/write token: ")).trim();
if (!token) throw new Error("A Blob token is required to enable media uploads.");
const filename = path.join(process.cwd(), ".env.local");
let envText = "";
try { envText = await readFile(filename, "utf8"); } catch {}
const line = `BLOB_READ_WRITE_TOKEN=${JSON.stringify(token)}`;
const expression = /^\s*BLOB_READ_WRITE_TOKEN\s*=.*$/m;
envText = expression.test(envText) ? envText.replace(expression, line) : `${envText.trimEnd()}${envText.trim() ? "\n" : ""}${line}\n`;
await writeFile(filename, envText, { encoding: "utf8", mode: 0o600 });
console.log("BLOB_READ_WRITE_TOKEN was saved to the ignored .env.local file. The token was not printed.");
