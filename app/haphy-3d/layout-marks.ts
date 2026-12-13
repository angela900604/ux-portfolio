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

export const RUG = { x: 0.05, z: 0.55, radius: 1.22 };
export const HAPHY_HOME = { x: 0.02, z: 0.48 };
export const ABOUT_SPOT = { x: -0.28, z: 0.42 };
export const WORK_SPOT = { x: 0.48, z: 0.9 };

export const HAPHY_SCALE = 0.52 / 1.9;
/** Rest pose faces the table and fireplace, about 40 degrees to the right of the camera. */
export const HAPHY_YAW = 0.78;

export const PLACED = {
  bookshelf: { position: [-1.42, 0, 0.16] as [number, number, number], rotation: [0, 0.42, 0] as [number, number, number], scale: 1.78 / 1.904 },
  frame: { position: [-1.02, 1.06, 0.58] as [number, number, number], rotation: [0, 0.55, 0] as [number, number, number], scale: 0.34 / 1.906 },
  tree: { position: [-0.95, 0, -0.15] as [number, number, number], rotation: [0, 0.15, 0] as [number, number, number], scale: 1.72 / 1.896 },
  window: { position: [-0.55, 0, -1.48] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: 1.42 / 1.666 },
  fireplace: { position: [1.52, 0, -1.08] as [number, number, number], rotation: [0, -0.18, 0] as [number, number, number], scale: 1.45 / 1.554 },
  chair: { position: [1.72, 0, 0.42] as [number, number, number], rotation: [0, -1.05, 0] as [number, number, number], scale: 0.92 / 1.656 },
  table: { position: [1.05, 0, 1.35] as [number, number, number], rotation: [0, 0.2, 0] as [number, number, number], scale: 0.44 / 0.882 },
  book: { position: [0.95, 0.44, 1.22] as [number, number, number], rotation: [0, 0.45, 0] as [number, number, number], scale: 0.3 / 1.905 },
};

/** Glass opening. Snow lives behind this plane, outside the room. */
export const WINDOW_VIEW = { x: -0.55, y: 0.98, z: -1.62, w: 0.58, h: 0.66 };

export const OBSTACLES: { x: number; z: number; r: number }[] = [
  { x: -1.42, z: 0.16, r: 0.58 },
  { x: -0.95, z: -0.15, r: 0.42 },
  { x: 1.52, z: -1.08, r: 0.72 },
  { x: 1.72, z: 0.42, r: 0.5 },
  { x: 1.05, z: 1.35, r: 0.48 },
  { x: -1.05, z: 0.12, r: 0.28 },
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
