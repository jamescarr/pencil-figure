import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SKILL = fileURLToPath(new URL("../skills/pencil-figure/", import.meta.url));

/** Runs one of the skill's scripts and resolves with { status, stdout, stderr }. */
export function run(script, args, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(SKILL, "scripts", script), ...args], {
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

/** Module text for a scene whose draw(s, k) runs `body`. */
export function scene(body, { seed = 1, size } = {}) {
  return [`export const seed = ${seed};`, ...(size ? [`export const size = ${JSON.stringify(size)};`] : []), `export default function draw(s, k) { ${body} }`, ""].join("\n");
}

/** [width, height] from a JPEG's start-of-frame marker. */
export function jpegSize(buf) {
  for (let at = 2; at < buf.length; ) {
    const marker = buf[at + 1];
    if (marker >= 0xc0 && marker <= 0xc2) return [buf.readUInt16BE(at + 7), buf.readUInt16BE(at + 5)];
    at += 2 + buf.readUInt16BE(at + 2);
  }
  throw new Error("no start of frame");
}
