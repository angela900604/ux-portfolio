import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const CACHE_PATH = path.resolve(import.meta.dirname, "../cache/tasks.json");

function readCache() {
  if (!fs.existsSync(CACHE_PATH)) return { tasks: [] };
  return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
}

function writeCache(cache) {
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n");
}

/** Stable hash of the billable request. Image bytes are hashed, not embedded. */
export function requestFingerprint(assetId, imageBytes, bodyWithoutImage) {
  const hash = crypto.createHash("sha256");
  hash.update(assetId);
  hash.update("\0");
  hash.update(imageBytes);
  hash.update("\0");
  hash.update(JSON.stringify(bodyWithoutImage));
  return hash.digest("hex");
}

export function findCachedTask(fingerprint) {
  const cache = readCache();
  return cache.tasks.find((task) => task.fingerprint === fingerprint) || null;
}

export function rememberTask(entry) {
  const cache = readCache();
  const existing = cache.tasks.findIndex((task) => task.fingerprint === entry.fingerprint);
  if (existing >= 0) cache.tasks[existing] = { ...cache.tasks[existing], ...entry };
  else cache.tasks.push(entry);
  writeCache(cache);
}
