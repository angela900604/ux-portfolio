import fs from "node:fs";
import path from "node:path";
import { redactSecrets } from "./env.mjs";

const API = "https://api.meshy.ai/openapi/v2";

export class MeshyError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

async function readError(response, key) {
  const raw = await response.text();
  const safe = redactSecrets(raw, key).slice(0, 800);
  return new MeshyError(`Meshy ${response.status} ${response.statusText}: ${safe}`, response.status, safe);
}

export function createClient(apiKey) {
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json",
  };

  return {
    async getBalance() {
      const response = await fetch(`${API}/balance`, { headers });
      if (!response.ok) throw await readError(response, apiKey);
      return response.json();
    },

    async listImageTo3dTasks() {
      const response = await fetch(`${API}/tasks?type=image-to-3d&page_size=1`, { headers });
      if (!response.ok) throw await readError(response, apiKey);
      return response.json();
    },

    async createImageTo3d(body) {
      const response = await fetch(`${API}/image-to-3d`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw await readError(response, apiKey);
      const task = await response.json();
      const retryAfter = Number(response.headers.get("retry-after")) || 5;
      return { task, retryAfter };
    },

    async getTask(id) {
      const response = await fetch(`${API}/tasks/${id}`, { headers });
      if (!response.ok) throw await readError(response, apiKey);
      const task = await response.json();
      const retryAfter = Number(response.headers.get("retry-after")) || 5;
      return { task, retryAfter };
    },
  };
}

export async function pollUntilDone(client, taskId, { onUpdate } = {}) {
  const terminal = new Set(["SUCCEEDED", "FAILED", "CANCELED"]);
  let waitMs = 5000;
  for (;;) {
    const { task, retryAfter } = await client.getTask(taskId);
    if (onUpdate) onUpdate(task);
    if (terminal.has(task.status)) return task;
    waitMs = Math.max(1000, (retryAfter || 5) * 1000);
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
}

export async function downloadGlb(url, destination, apiKey) {
  const response = await fetch(url);
  if (!response.ok) throw await readError(response, apiKey);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const bytes = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(destination, bytes);
  return bytes.length;
}
