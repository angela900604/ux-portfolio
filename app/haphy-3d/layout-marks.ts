/**
 * Room coordinates in meters. Camera looks toward -Z from the front of the room.
 * Scales come from measured GLB bounding boxes (world-space, before skinning):
 * bookshelf 1.390 x 1.904 x 0.473
 * frame     1.749 x 1.906 x 0.675
 * fireplace 1.879 x 1.554 x 0.683
 * chair     1.897 x 1.656 x 1.413
 * tree      1.074 x 1.896 x 1.118
 * table     1.903 x 0.882 x 1.903
 * book      1.905 x 0.428 x 1.677  (already lying flat)
 * window    1.904 x 1.666 x 0.448
 * haphy     1.832 x 1.900 x 1.716  (feet at y = 0)
 */

export const RUG = { x: -0.06, z: 0.43, radius: 1.17 };
export const HAPHY_HOME = { x: -0.06, z: 0.43 };
export const ABOUT_SPOT = { x: -0.66, z: 0.43 };
export const WORK_SPOT = { x: 0.40, z: 0.94 };

export const HAPHY_SCALE = 0.55 / 1.9;
/** Rest pose faces the table and fireplace, a gentle three-quarter view after accounting for the GLB’s baked heading. */
export const HAPHY_YAW = 0.12;

export const PLACED = {
  bookshelf: { position: [-1.68, 0, 0.16] as [number, number, number], rotation: [0, 0.42, 0] as [number, number, number], scale: 1.78 / 1.904 },
  frame: { position: [-1.52, 0.88, 0.48] as [number, number, number], rotation: [0, 0.42, 0] as [number, number, number], scale: 0.32 / 1.906 },
  tree: { position: [-0.94, 0, -0.89] as [number, number, number], rotation: [0, 0.15, 0] as [number, number, number], scale: 1.65 / 1.896 },
  window: { position: [-0.39, 0.44, -1.87] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: 1.35 / 1.666 },
  fireplace: { position: [1.12, 0, -1.27] as [number, number, number], rotation: [0, -0.18, 0] as [number, number, number], scale: 1.45 / 1.554 },
  chair: { position: [1.65, 0, 0.23] as [number, number, number], rotation: [0, -1.05, 0] as [number, number, number], scale: 1.10 / 1.656 },
  table: { position: [1.06, 0, 1.42] as [number, number, number], rotation: [0, 0.2, 0] as [number, number, number], scale: 0.44 / 0.882 },
  book: { position: [0.93, 0.44, 1.40] as [number, number, number], rotation: [0, 0.45, 0] as [number, number, number], scale: 0.3 / 1.905 },
};

/** Glass opening. Snow lives behind this plane, outside the room. */
export const WINDOW_VIEW = { x: PLACED.window.position[0], y: 1.10, z: -2.105, w: 0.73, h: 0.92 };
// The shelf top is y=.85+.042/2=.871. The upright journal sits flush on it, well inside the shelf depth.
export const ABOUT_BOOK = { position: [-1.59,.871,.37] as [number,number,number], rotation: PLACED.bookshelf.rotation };

export const OBSTACLES: { x: number; z: number; r: number }[] = [
  { x: -1.68, z: 0.16, r: 0.58 },
  { x: -0.94, z: -0.89, r: 0.49 },
  { x: 1.12, z: -1.27, r: 0.72 },
  { x: 1.65, z: 0.23, r: 0.63 },
  { x: 1.06, z: 1.42, r: 0.55 },
  { x: -1.04, z: -0.46, r: 0.28 },
];

export function insideRug(x: number, z: number) {
  const dx = x - RUG.x;
  const dz = z - RUG.z;
  return dx * dx + dz * dz <= (RUG.radius - 0.12) * (RUG.radius - 0.12);
}

export function pushOutOfObstacles(x: number, z: number) {
  let px = x;
  let pz = z;
  for (const obstacle of OBSTACLES) {
    const dx = px - obstacle.x;
    const dz = pz - obstacle.z;
    const dist = Math.hypot(dx, dz);
    if (dist < obstacle.r && dist > 0.0001) {
      px = obstacle.x + (dx / dist) * obstacle.r;
      pz = obstacle.z + (dz / dist) * obstacle.r;
    }
  }
  return { x: px, z: pz };
}

export function clampToRug(x: number, z: number) {
  const dx = x - RUG.x;
  const dz = z - RUG.z;
  const dist = Math.hypot(dx, dz) || 1;
  const limit = RUG.radius - 0.16;
  if (dist <= limit) return { x, z };
  return { x: RUG.x + (dx / dist) * limit, z: RUG.z + (dz / dist) * limit };
}
