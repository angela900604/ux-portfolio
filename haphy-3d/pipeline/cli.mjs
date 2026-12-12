import fs from "node:fs";
import path from "node:path";
import { loadMeshyApiKey } from "./env.mjs";
import { ASSETS, SHARED_SPEC, buildImageTo3dBody, getAsset } from "./assets.mjs";
import { estimateImageTo3dCredits } from "./pricing.mjs";
import { findCachedTask, rememberTask, requestFingerprint } from "./cache.mjs";
import { createClient, downloadGlb, pollUntilDone } from "./meshy-client.mjs";

const LAB = path.resolve(import.meta.dirname, "..");
const REFERENCES = path.join(LAB, "references", "assets");
const OUTPUT = path.join(LAB, "output");
const REQUESTS = path.join(LAB, "requests");

function usage() {
  console.log(`Haphy 3D Meshy pipeline

  node haphy-3d/pipeline/cli.mjs check
  node haphy-3d/pipeline/cli.mjs prepare <asset-id>
  node haphy-3d/pipeline/cli.mjs generate <asset-id> --approve

check    Non-billable. Reads the credit balance and lists existing image-to-3d tasks.
prepare  Writes the request JSON and prints the credit cost. Does not call the create endpoint.
generate Creates a paid task, polls it, and downloads the GLB.
         Refuses to run unless you pass --approve and set MESHY_ALLOW_PAID=1.
         A cached fingerprint for the same image and settings is never submitted again.
`);
}

function imagePathFor(asset) {
  return path.join(REFERENCES, asset.referenceFile);
}

function previewBody(asset) {
  const imagePath = imagePathFor(asset);
  const body = buildImageTo3dBody(asset, `<data-uri of references/assets/${asset.referenceFile}>`);
  return {
    assetId: asset.id,
    title: asset.title,
    ready: fs.existsSync(imagePath),
    referenceImage: path.relative(path.resolve(LAB, ".."), imagePath),
    credits: estimateImageTo3dCredits({ ...SHARED_SPEC, texture_prompt: asset.texturePrompt }),
    endpoint: "POST https://api.meshy.ai/openapi/v2/image-to-3d",
    body,
    notes: [
      "Not submitted. Creating this task spends credits.",
      "Meshy 7.5 only honors target_polycount when should_remesh is true.",
      "geometry_resolution is standard. 2K here is the texture, not Ultra geometry.",
      "The room plate is references/christmas-living-room-concept.png. Do not send that file as image_url.",
    ],
  };
}

async function check() {
  const key = loadMeshyApiKey();
  const client = createClient(key);
  const balance = await client.getBalance();
  let listed = null;
  let listError = null;
  try {
    listed = await client.listImageTo3dTasks();
  } catch (error) {
    listError = error.message;
  }
  const taskCount = Array.isArray(listed?.data)
    ? listed.data.length
    : Array.isArray(listed)
      ? listed.length
      : null;
  console.log(
    JSON.stringify(
      {
        ok: true,
        endpoint: "GET /openapi/v2/balance",
        balance: balance.balance,
        monthlyCredits: balance.monthly_credits,
        permanentCredits: balance.permanent_credits,
        monthlyResetsAt: balance.monthly_resets_at,
        imageTo3dList: listError ? { ok: false, error: listError } : { ok: true, returned: taskCount },
      },
      null,
      2,
    ),
  );
}

function prepare(assetId) {
  const asset = getAsset(assetId);
  const preview = previewBody(asset);
  fs.mkdirSync(REQUESTS, { recursive: true });
  const destination = path.join(REQUESTS, `${asset.id}.preview.json`);
  fs.writeFileSync(destination, JSON.stringify(preview, null, 2) + "\n");
  console.log(
    JSON.stringify(
      {
        wrote: path.relative(path.resolve(LAB, ".."), destination),
        asset: asset.id,
        credits: preview.credits,
        referencePresent: preview.ready,
        submitted: false,
      },
      null,
      2,
    ),
  );
  if (!preview.ready) {
    console.error(
      `Missing reference image: haphy-3d/references/assets/${asset.referenceFile}. The request is prepared but cannot be sent.`,
    );
  }
}

async function fileToDataUri(filePath) {
  const bytes = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : ext === ".webp" ? "image/webp" : "image/png";
  return { bytes, dataUri: `data:${mime};base64,${bytes.toString("base64")}` };
}

async function generate(assetId, approve) {
  if (!approve || process.env.MESHY_ALLOW_PAID !== "1") {
    console.error(
      "Refusing to create a paid Meshy task. Pass --approve and set MESHY_ALLOW_PAID=1 after you have approved the spend.",
    );
    process.exitCode = 2;
    return;
  }
  const asset = getAsset(assetId);
  const imagePath = imagePathFor(asset);
  if (!fs.existsSync(imagePath)) {
    throw new Error(`Missing reference image: ${imagePath}`);
  }
  const { bytes, dataUri } = await fileToDataUri(imagePath);
  const body = buildImageTo3dBody(asset, dataUri);
  const { image_url: _image, ...spec } = body;
  const fingerprint = requestFingerprint(asset.id, bytes, spec);
  const cached = findCachedTask(fingerprint);
  if (cached) {
    console.log(
      JSON.stringify(
        {
          submitted: false,
          reason: "cache-hit",
          taskId: cached.taskId,
          status: cached.status,
          glb: cached.glb || null,
        },
        null,
        2,
      ),
    );
    return;
  }
  const key = loadMeshyApiKey();
  const client = createClient(key);
  const created = await client.createImageTo3d(body);
  rememberTask({
    fingerprint,
    assetId: asset.id,
    taskId: created.task.id,
    status: created.task.status,
    createdAt: new Date().toISOString(),
  });
  const finished = await pollUntilDone(client, created.task.id, {
    onUpdate(task) {
      console.error(`${task.status} ${task.progress ?? 0}`);
    },
  });
  if (finished.status !== "SUCCEEDED") {
    rememberTask({ fingerprint, assetId: asset.id, taskId: finished.id, status: finished.status });
    throw new Error(`Task ${finished.id} ended as ${finished.status}.`);
  }
  const glbUrl = finished.output?.model_urls?.glb;
  if (!glbUrl) throw new Error(`Task ${finished.id} succeeded without a GLB URL.`);
  const destination = path.join(OUTPUT, `${asset.id}.glb`);
  const bytesWritten = await downloadGlb(glbUrl, destination, key);
  rememberTask({
    fingerprint,
    assetId: asset.id,
    taskId: finished.id,
    status: finished.status,
    glb: path.relative(path.resolve(LAB, ".."), destination),
    faceCount: finished.output?.face_count ?? null,
    consumedCredits: finished.consumed_credits ?? null,
  });
  console.log(
    JSON.stringify(
      {
        submitted: true,
        taskId: finished.id,
        bytes: bytesWritten,
        faceCount: finished.output?.face_count ?? null,
        glb: path.relative(path.resolve(LAB, ".."), destination),
      },
      null,
      2,
    ),
  );
}

const [command, assetId, ...rest] = process.argv.slice(2);
const approve = rest.includes("--approve");

try {
  if (command === "check") await check();
  else if (command === "prepare") {
    if (!assetId) throw new Error("prepare needs an asset id. Example: prepare vintage-wooden-bookshelf");
    prepare(assetId);
  } else if (command === "generate") {
    if (!assetId) throw new Error("generate needs an asset id.");
    await generate(assetId, approve);
  } else if (command === "list") {
    console.log(ASSETS.map((asset) => asset.id).join("\n"));
  } else {
    usage();
    if (command) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message || String(error));
  process.exitCode = 1;
}
