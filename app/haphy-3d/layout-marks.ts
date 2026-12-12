/** Room coordinates in meters. Camera looks toward -Z from the front of the room. */
export const RUG = { x: 0.05, z: 0.2, radius: 1.22 };
export const HAPHY_HOME = { x: 0.02, z: 0.28 };
export const ABOUT_SPOT = { x: -0.72, z: -0.15 };
export const WORK_SPOT = { x: 0.55, z: 0.72 };

export const OBSTACLES: { x: number; z: number; r: number }[] = [
  { x: -1.85, z: -0.15, r: 0.55 },
  { x: -0.85, z: -1.35, r: 0.55 },
  { x: 1.55, z: -1.45, r: 0.7 },
  { x: 1.75, z: -0.15, r: 0.55 },
  { x: 1.15, z: 1.2, r: 0.48 },
  { x: -0.95, z: -0.7, r: 0.38 },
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
