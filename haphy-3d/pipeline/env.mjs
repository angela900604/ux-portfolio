import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");

/** Load MESHY_API_KEY from .env.local. Never prints the value. */
export function loadMeshyApiKey() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error("Missing .env.local. Add MESHY_API_KEY there. Do not commit it.");
  }
  const text = fs.readFileSync(envPath, "utf8");
  let key = "";
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const name = trimmed.slice(0, eq).trim();
    if (name !== "MESHY_API_KEY") continue;
    key = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
  }
  if (!key) {
    throw new Error("MESHY_API_KEY is not set in .env.local.");
  }
  if (key.length < 12) {
    throw new Error("MESHY_API_KEY in .env.local looks too short to be valid.");
  }
  return key;
}

export function redactSecrets(text, key) {
  if (!key || !text) return text;
  return String(text).split(key).join("[redacted]");
}
