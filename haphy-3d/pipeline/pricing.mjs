/**
 * Image-to-3D credit costs for Meshy 7.5, from
 * https://docs.meshy.ai/en/api/pricing (December 2026).
 * Texture model does not change the price. PBR does not add a surcharge.
 * Ultra geometry (`geometry_resolution` 2k or 4k) is +5.
 * `add_low_poly: true` is +10.
 */
const MESH_ONLY = 20;
const TEXTURE_2K_OR_4K = 30;
const TEXTURE_8K = 35;
const ULTRA_GEOMETRY = 5;
const LOW_POLY = 10;

export function estimateImageTo3dCredits(body) {
  if (body.ai_model !== "meshy-7.5" && body.ai_model !== "latest") {
    throw new Error(
      `This estimator only covers Meshy 7.5. Refusing to guess a price for ${body.ai_model}.`,
    );
  }
  let credits = MESH_ONLY;
  if (body.should_texture !== false) {
    if (body.texture_resolution === "8k") credits = TEXTURE_8K;
    else credits = TEXTURE_2K_OR_4K;
  }
  if (body.geometry_resolution === "2k" || body.geometry_resolution === "4k") {
    credits += ULTRA_GEOMETRY;
  }
  if (body.add_low_poly === true) credits += LOW_POLY;
  return credits;
}
