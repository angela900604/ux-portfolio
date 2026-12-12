/**
 * Furniture roadmap for the Haphy Christmas living room.
 * Visual source of truth: references/christmas-living-room-concept.png.
 * That plate is never the image_url. Each asset still needs its own isolated photo.
 * Haphy herself is not in this list. Use the existing rigged GLB.
 *
 * target_polycount is the midpoint of the 20,000–30,000 brief.
 * Meshy 7.5 ignores target_polycount unless should_remesh is true,
 * and then the mesh is triangles when topology is "triangle".
 * geometry_resolution stays "standard" so Ultra geometry (+5 credits) is not added.
 * "2K" in the brief is texture_resolution, not geometry_resolution.
 */
export const SHARED_SPEC = {
  ai_model: "meshy-7.5",
  geometry_resolution: "standard",
  should_texture: true,
  texture_model: "meshy-7",
  enable_pbr: true,
  texture_resolution: "2k",
  target_formats: ["glb"],
  should_remesh: true,
  topology: "triangle",
  target_polycount: 25000,
  image_enhancement: false,
  add_low_poly: false,
  moderation: false,
};

const STYLE =
  "Single isolated object, centered, full object in frame, plain neutral background. No room, no character, no interface, no text, no logo. Match the approved Christmas living room: realistic materials, warm honey wood, cream fabric, brick and terracotta. Keep highlights and shadows out of the color. Real furniture scale.";

export const ASSETS = [
  {
    id: "vintage-wooden-bookshelf",
    title: "Vintage wooden bookshelf",
    referenceFile: "01-vintage-wooden-bookshelf.png",
    texturePrompt:
      "Tall honey-oak bookshelf matching the isolated reference: trailing ivy over the top left, stacked books on top, a globe on the upper shelf, clothbound books in cream, red, blue, and olive, a lantern and a tiny rabbit figurine on the lower shelf, and two drawers with brass knobs. Leave the middle shelf free of a picture frame so a separate gold frame can be placed there. Do not model a frame. " +
      STYLE,
  },
  {
    id: "ornate-golden-picture-frame",
    title: "Ornate golden picture frame",
    referenceFile: "02-ornate-golden-frame.png",
    spec: { target_polycount: 10000 },
    texturePrompt:
      "Ornate antique picture frame in aged gold, with deep carved scrolls, beading, and floral crest. Realistic metallic gold, worn highlights kept in the metal response rather than painted on. The inner picture opening is a plain flat blank panel, no portrait, no image, and no text, so a separate portrait texture can replace it. " +
      STYLE,
  },
  {
    id: "red-brick-fireplace",
    title: "Vintage Christmas brick fireplace",
    referenceFile: "03-vintage-brick-fireplace.png",
    texturePrompt:
      "Vintage red-brick fireplace with an arched opening, rustic timber mantel, and a stone hearth. Iron grate and unlit logs inside a hollow dark firebox. No flame mesh, no embers, and no orange fire glow. Evergreen garland with red berries, a red knitted stocking with a cream cuff, a cream fair-isle stocking, unlit pillar candles, a snow globe, and a small gold-framed winter painting. Warm nostalgic cottage materials. " +
      STYLE,
  },
  {
    id: "decorated-christmas-tree",
    title: "Vintage Christmas tree",
    referenceFile: "05-christmas-tree.png",
    spec: { target_polycount: 30000 },
    texturePrompt:
      "Dense realistic fir with fine pine needles. Deep red velvet bows, vintage gold and red glass ornaments, and a gold star topper. Warm-white fairy-light bulbs are small points without a painted glow halo, so each light can twinkle on its own in the scene. No gifts at the base. No text. " +
      STYLE,
  },
  {
    id: "cream-fabric-armchair",
    title: "Cream vintage armchair",
    referenceFile: "04-cream-armchair.png",
    texturePrompt:
      "Cream bouclé armchair with rounded arms, plush seat and back cushions, and visible stitched seams. A chunky ivory knit blanket with natural folds over the back and one arm. A vintage red plaid cushion. A small cream bunny plush on the seat, a stuffed toy rather than the character. Turned rustic wooden legs. Keep the original proportions and cozy colours. " +
      STYLE,
  },
  {
    id: "round-wooden-coffee-table",
    title: "Vintage round wooden coffee table",
    referenceFile: "06-round-coffee-table.png",
    spec: { target_polycount: 15000 },
    texturePrompt:
      "Low round coffee table in rich warm brown wood. Thick circular top with a softly rounded edge, visible grain, subtle age marks, and a natural satin finish. Four vintage turned wooden legs. The tabletop is completely empty: no book, mug, lantern, or decoration. " +
      STYLE,
  },
  {
    id: "vintage-blue-gold-hardcover-book",
    title: "Vintage blue and gold hardcover book",
    referenceFile: "07-vintage-blue-book.png",
    spec: { target_polycount: 10000 },
    texturePrompt:
      "One closed hardcover. Deep slate-blue cloth with an antique gold-foil lop-eared rabbit, ornate gold borders, gold botanical corners, and a small gold bow. Thick aged ivory page edges. Subtle wear on the corners and spine. Realistic cloth and paper. No readable text. No glowing outline. " +
      STYLE,
  },
  {
    id: "wooden-window-and-curtains",
    title: "Vintage wooden window and curtains",
    referenceFile: "08-vintage-window-curtains.png",
    spec: { target_polycount: 20000 },
    texturePrompt:
      "Dark warm-brown wooden window with four empty rectangular panes, aged grain, a rustic sill, and a brass curtain rod. Thick cream woven curtains with natural folds, tied back with deep red velvet bows. The openings stay empty. No glass, no outdoor scene, no snow, no light, and no extra furniture. " +
      STYLE,
  },
  {
    id: "ivory-fluffy-rug",
    title: "Cream shaggy round rug",
    referenceFile: "09-cream-round-rug.png",
    spec: { target_polycount: 10000 },
    texturePrompt:
      "Large circular ivory and warm-cream shag rug. Thick soft pile with natural fibre variation in cream and beige, shown as texture rather than separate strands. Soft rounded edge and a flat underside. No embroidery, no bow, no berries, no stripes, no furniture, no character, and no baked lighting. " +
      STYLE,
  },
  {
    id: "christmas-decorations",
    title: "Vintage Christmas gifts and decorations",
    referenceFile: "10-christmas-gifts.png",
    spec: { target_polycount: 15000 },
    texturePrompt:
      "Vintage gift boxes in several sizes, wrapped in kraft, muted forest green, and deep burgundy paper, with antique gold ribbon and deep red velvet bows. Realistic folds and detailed paper and cloth. No text, no logo, no furniture, and no baked flame or glow. Keep the lantern, rocking horse, pine, pinecones, candle, and snow globe from the reference, with the flames left dark. " +
      STYLE,
  },
];

export function getAsset(idOrSlug) {
  const key = String(idOrSlug || "").toLowerCase();
  const asset = ASSETS.find(
    (item) => item.id === key || item.id.startsWith(key) || item.title.toLowerCase() === key,
  );
  if (!asset) {
    throw new Error(
      `Unknown asset "${idOrSlug}". Known ids: ${ASSETS.map((item) => item.id).join(", ")}`,
    );
  }
  return asset;
}

export function buildImageTo3dBody(asset, imageUrl) {
  const prompt = asset.texturePrompt;
  if (prompt.length > 800) {
    throw new Error(`texture_prompt for ${asset.id} is ${prompt.length} characters. Meshy rejects prompts over 800.`);
  }
  return {
    image_url: imageUrl,
    ...SHARED_SPEC,
    ...asset.spec,
    texture_prompt: prompt,
  };
}
