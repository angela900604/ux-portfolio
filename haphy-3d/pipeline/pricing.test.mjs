import assert from "node:assert/strict";
import test from "node:test";
import { estimateImageTo3dCredits } from "./pricing.mjs";
import { ASSETS, SHARED_SPEC, buildImageTo3dBody, getAsset } from "./assets.mjs";

test("bookshelf spec is 30 credits and stays inside the furniture brief", () => {
  const asset = getAsset("vintage-wooden-bookshelf");
  const body = buildImageTo3dBody(asset, "data:image/png;base64,aaaa");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.texture_model, "meshy-7");
  assert.equal(body.topology, "triangle");
  assert.equal(body.should_remesh, true);
  assert.equal(body.target_polycount, 25000);
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(body.geometry_resolution, "standard");
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.equal(estimateImageTo3dCredits(SHARED_SPEC), 30);
});

test("ultra geometry and 8k textures change the official price", () => {
  assert.equal(
    estimateImageTo3dCredits({ ...SHARED_SPEC, geometry_resolution: "2k" }),
    35,
  );
  assert.equal(
    estimateImageTo3dCredits({ ...SHARED_SPEC, texture_resolution: "8k" }),
    35,
  );
  assert.equal(estimateImageTo3dCredits({ ...SHARED_SPEC, add_low_poly: true }), 40);
  assert.equal(estimateImageTo3dCredits({ ...SHARED_SPEC, should_texture: false }), 20);
});

test("the picture frame is a 10k-face mesh at the same 30 credit texture price", () => {
  const body = buildImageTo3dBody(getAsset("ornate-golden-picture-frame"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 10000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /blank panel/);
});

test("the fireplace stays a 25k unlit mesh at 30 credits", () => {
  const body = buildImageTo3dBody(getAsset("red-brick-fireplace"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 25000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /hollow dark firebox/);
  assert.match(body.texture_prompt, /no orange fire glow/i);
});

test("the cream armchair is a 25k decorative mesh at 30 credits", () => {
  const body = buildImageTo3dBody(getAsset("cream-fabric-armchair"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 25000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /chunky ivory knit blanket/);
});

test("the christmas tree is a 30k mesh at the same 30 credit texture price", () => {
  const body = buildImageTo3dBody(getAsset("decorated-christmas-tree"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 30000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /gold star/);
});

test("the coffee table is an empty 15k mesh at the same 30 credit texture price", () => {
  const body = buildImageTo3dBody(getAsset("round-wooden-coffee-table"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 15000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /completely empty/);
});

test("the blue book is a closed 10k mesh at the same 30 credit texture price", () => {
  const body = buildImageTo3dBody(getAsset("vintage-blue-gold-hardcover-book"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 10000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /No glowing outline/);
});

test("the window is an open 20k mesh at the same 30 credit texture price", () => {
  const body = buildImageTo3dBody(getAsset("wooden-window-and-curtains"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 20000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /openings stay empty/);
});

test("the rug is a plain 10k circle at the same 30 credit texture price", () => {
  const body = buildImageTo3dBody(getAsset("ivory-fluffy-rug"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 10000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /No embroidery/);
});

test("the gifts are a 15k decorative group at the same 30 credit texture price", () => {
  const body = buildImageTo3dBody(getAsset("christmas-decorations"), "data:image/png;base64,aaaa");
  assert.equal(body.target_polycount, 15000);
  assert.equal(body.should_remesh, true);
  assert.equal(body.topology, "triangle");
  assert.equal(body.enable_pbr, true);
  assert.equal(body.texture_resolution, "2k");
  assert.equal(body.ai_model, "meshy-7.5");
  assert.deepEqual(body.target_formats, ["glb"]);
  assert.equal(estimateImageTo3dCredits(body), 30);
  assert.match(body.texture_prompt, /no baked flame or glow/i);
});

test("every furniture prompt fits the Meshy 800 character limit", () => {
  for (const asset of ASSETS) {
    const body = buildImageTo3dBody(asset, "data:image/png;base64,aaaa");
    assert.ok(
      body.texture_prompt.length <= 800,
      `${asset.id} prompt is ${body.texture_prompt.length} characters`,
    );
  }
});
