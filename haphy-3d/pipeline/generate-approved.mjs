/**
 * Submits only the approved furniture set.
 * Assets 09 and 10 are refused here. The spend cap is 240 credits.
 *
 *   MESHY_ALLOW_PAID=1 node haphy-3d/pipeline/generate-approved.mjs --approve
 */
import fs from "node:fs";
import path from "node:path";
import { loadMeshyApiKey } from "./env.mjs";
import { buildImageTo3dBody, getAsset } from "./assets.mjs";
import { estimateImageTo3dCredits } from "./pricing.mjs";
import { findCachedTask, rememberTask, requestFingerprint } from "./cache.mjs";
import { createClient, downloadGlb } from "./meshy-client.mjs";

const BUDGET = 240;
const APPROVED = [
  "vintage-wooden-bookshelf",
  "ornate-golden-picture-frame",
  "red-brick-fireplace",
  "cream-fabric-armchair",
  "decorated-christmas-tree",
  "round-wooden-coffee-table",
  "vintage-blue-gold-hardcover-book",
  "wooden-window-and-curtains",
];
const REFUSED = new Set(["ivory-fluffy-rug", "christmas-decorations"]);

const LAB = path.resolve(import.meta.dirname, "..");
const REFERENCES = path.join(LAB, "references", "assets");
const OUTPUT = path.join(LAB, "output");
const TEXTURES = path.join(OUTPUT, "textures");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function log(event) {
  console.error(JSON.stringify({ t: new Date().toISOString(), ...event }));
}

async function createWithRetry(client, body) {
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      return await client.createImageTo3d(body);
    } catch (error) {
      if (error.status !== 429 || attempt === 4) throw error;
      log({ event: "rate-limited", attempt, waitSec: 20 });
      await sleep(20000);
    }
  }
  throw new Error("Meshy create retries exhausted.");
}

async function downloadUrl(url, destination) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed ${response.status} for ${path.basename(destination)}`);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const bytes = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(destination, bytes);
  return bytes.length;
}

function textureEntries(output) {
  const urls = output?.texture_urls;
  if (!urls) return [];
  const groups = Array.isArray(urls) ? urls : [urls];
  const entries = [];
  groups.forEach((group, index) => {
    if (!group || typeof group !== "object") return;
    for (const [name, value] of Object.entries(group)) {
      if (typeof value === "string" && value.startsWith("http")) {
        entries.push({ name: groups.length > 1 ? `${name}-${index}` : name, url: value });
      }
    }
  });
  return entries;
}

function inspectGlb(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.toString("utf8", 0, 4) !== "glTF") {
    return { ok: false, reason: "not a glb" };
  }
  const jsonLength = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLength).toString("utf8"));
  let triangles = 0;
  for (const mesh of json.meshes || []) {
    for (const prim of mesh.primitives || []) {
      const indices = json.accessors?.[prim.indices];
      if (indices?.count) triangles += Math.floor(indices.count / 3);
    }
  }
  const materials = (json.materials || []).map((material) => ({
    name: material.name || "",
    pbr: Boolean(material.pbrMetallicRoughness),
  }));
  return {
    ok: true,
    triangles,
    meshes: (json.meshes || []).length,
    materials,
  };
}

async function main() {
  if (!process.argv.includes("--approve") || process.env.MESHY_ALLOW_PAID !== "1") {
    throw new Error("Refusing paid generation. Pass --approve and set MESHY_ALLOW_PAID=1.");
  }
  for (const id of APPROVED) {
    if (REFUSED.has(id)) throw new Error(`Refused asset was included: ${id}`);
  }

  const jobs = [];
  let estimated = 0;
  for (const id of APPROVED) {
    const asset = getAsset(id);
    const imagePath = path.join(REFERENCES, asset.referenceFile);
    if (!fs.existsSync(imagePath)) throw new Error(`Missing reference image: ${imagePath}`);
    const bytes = fs.readFileSync(imagePath);
    const mime = "image/png";
    const dataUri = `data:${mime};base64,${bytes.toString("base64")}`;
    const body = buildImageTo3dBody(asset, dataUri);
    const { image_url: _image, ...spec } = body;
    const credits = estimateImageTo3dCredits(body);
    const fingerprint = requestFingerprint(asset.id, bytes, spec);
    const cached = findCachedTask(fingerprint);
    const glbPath = path.join(OUTPUT, `${asset.id}.glb`);
    const already = cached?.status === "SUCCEEDED" && fs.existsSync(glbPath);
    if (!already) estimated += credits;
    jobs.push({ asset, body, spec, credits, fingerprint, cached, glbPath, already });
  }

  if (estimated > BUDGET) {
    throw new Error(`Estimated ${estimated} credits exceeds the ${BUDGET} budget. Nothing was submitted.`);
  }

  const key = loadMeshyApiKey();
  const client = createClient(key);
  const balance = await client.getBalance();
  log({
    event: "budget",
    estimated,
    budget: BUDGET,
    balance: balance.balance,
    skipped: jobs.filter((job) => job.already).map((job) => job.asset.id),
  });
  if (balance.balance < estimated) {
    throw new Error(`Balance ${balance.balance} is below the ${estimated} credit estimate. Nothing was submitted.`);
  }

  let spent = 0;
  for (const job of jobs) {
    if (job.already) {
      log({ event: "skip-cached", asset: job.asset.id, taskId: job.cached.taskId });
      job.taskId = job.cached.taskId;
      continue;
    }
    if (job.cached?.taskId && job.cached.status && job.cached.status !== "FAILED" && job.cached.status !== "CANCELED") {
      job.taskId = job.cached.taskId;
      log({ event: "resume", asset: job.asset.id, taskId: job.taskId, status: job.cached.status });
      continue;
    }
    if (spent + job.credits > BUDGET) {
      throw new Error(`Stopping before ${job.asset.id}. Spent ${spent} and the next task would pass ${BUDGET}.`);
    }
    const created = await createWithRetry(client, job.body);
    job.taskId = created.task.id;
    spent += job.credits;
    rememberTask({
      fingerprint: job.fingerprint,
      assetId: job.asset.id,
      taskId: job.taskId,
      status: created.task.status,
      createdAt: new Date().toISOString(),
      consumedCredits: created.task.consumed_credits ?? job.credits,
    });
    log({
      event: "created",
      asset: job.asset.id,
      taskId: job.taskId,
      status: created.task.status,
      spent,
    });
    await sleep(1500);
  }

  const pending = new Set(jobs.map((job) => job.asset.id));
  const finished = new Map();
  while (pending.size > 0) {
    for (const job of jobs) {
      if (!pending.has(job.asset.id)) continue;
      const { task } = await client.getTask(job.taskId);
      log({ event: "poll", asset: job.asset.id, status: task.status, progress: task.progress ?? 0 });
      if (task.status === "SUCCEEDED" || task.status === "FAILED" || task.status === "CANCELED") {
        pending.delete(job.asset.id);
        finished.set(job.asset.id, task);
        rememberTask({
          fingerprint: job.fingerprint,
          assetId: job.asset.id,
          taskId: task.id,
          status: task.status,
          consumedCredits: task.consumed_credits ?? job.credits,
        });
      }
    }
    if (pending.size > 0) await sleep(8000);
  }

  const manifest = [];
  for (const job of jobs) {
    const task = finished.get(job.asset.id);
    const record = {
      assetId: job.asset.id,
      title: job.asset.title,
      taskId: job.taskId,
      status: task?.status || (job.already ? "SUCCEEDED" : "UNKNOWN"),
      credits: task?.consumed_credits ?? (job.already ? 0 : job.credits),
      targetPolycount: job.spec.target_polycount,
      glb: null,
      textures: [],
      inspection: null,
    };
    if (record.status === "SUCCEEDED") {
      const glbUrl = task?.output?.model_urls?.glb;
      if (job.already && fs.existsSync(job.glbPath)) {
        record.glb = path.relative(path.resolve(LAB, ".."), job.glbPath);
      } else if (glbUrl) {
        const bytes = await downloadGlb(glbUrl, job.glbPath, key);
        record.glb = path.relative(path.resolve(LAB, ".."), job.glbPath);
        record.bytes = bytes;
        for (const texture of textureEntries(task.output)) {
          const safeName = texture.name.replace(/[^a-z0-9_-]/gi, "");
          const dest = path.join(TEXTURES, job.asset.id, `${safeName}.png`);
          try {
            const size = await downloadUrl(texture.url, dest);
            record.textures.push({ name: safeName, bytes: size, path: path.relative(path.resolve(LAB, ".."), dest) });
          } catch (error) {
            record.textures.push({ name: safeName, error: error.message });
          }
        }
      }
      if (fs.existsSync(job.glbPath)) record.inspection = inspectGlb(job.glbPath);
      rememberTask({
        fingerprint: job.fingerprint,
        assetId: job.asset.id,
        taskId: job.taskId,
        status: "SUCCEEDED",
        glb: record.glb,
        faceCount: record.inspection?.triangles ?? null,
        consumedCredits: record.credits,
      });
    }
    manifest.push(record);
    log({ event: "saved", asset: job.asset.id, status: record.status, triangles: record.inspection?.triangles ?? null });
  }

  const manifestPath = path.join(LAB, "manifest.json");
  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        budget: BUDGET,
        submittedCredits: spent,
        balanceBefore: balance.balance,
        assets: manifest,
        held: ["ivory-fluffy-rug", "christmas-decorations"],
      },
      null,
      2,
    ) + "\n",
  );
  console.log("BATCH_DONE");
  console.log(JSON.stringify({ spent, manifest: manifestPath, assets: manifest.map((item) => ({
    id: item.assetId,
    status: item.status,
    triangles: item.inspection?.triangles ?? null,
    glb: item.glb,
  })) }, null, 2));
}

main().catch((error) => {
  console.error(error.message || String(error));
  process.exitCode = 1;
});
