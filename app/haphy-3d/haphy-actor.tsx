"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box3, Bone, Group, Mesh, Quaternion, Vector3 } from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { HAPHY_HOME, HAPHY_SCALE, HAPHY_YAW, clampToRug, insideRug, pushOutOfObstacles } from "./layout-marks";

const AXIS_X = new Vector3(1, 0, 0);
const AXIS_Y = new Vector3(0, 1, 0);
const AXIS_Z = new Vector3(0, 0, 1);

type Spot = { x: number; z: number };

export function HaphyActor({
  url,
  target,
  reduced,
  onArrive,
}: {
  url: string;
  target: Spot | null;
  reduced: boolean;
  onArrive: () => void;
}) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => cloneSkinned(scene), [scene]);
  const actor = useRef<Group>(null);
  const body = useRef<Group>(null);
  const bones = useRef<Record<string, Bone>>({});
  const rest = useRef<Record<string, Quaternion>>({});
  const pos = useRef({ ...HAPHY_HOME, yaw: HAPHY_YAW });
  const hop = useRef(0);
  const travel = useRef(0);
  const time = useRef(0);
  const arrived = useRef<Spot | null>(null);
  const bendQ = useRef(new Quaternion());
  const idle = useRef({ mode: "sit" as "sit" | "look" | "sniff" | "settle" | "groom", until: 1.4, look: 0.12, start: 0 });
  const mood = useRef({ look: 0, sniff: 0, settle: 0, groom: 0 });

  useLayoutEffect(() => {
    const found: Record<string, Bone> = {};
    const rests: Record<string, Quaternion> = {};
    model.traverse((obj) => {
      if ((obj as Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if ((obj as Bone).isBone) {
        const bone = obj as Bone;
        found[bone.name] = bone;
        rests[bone.name] = bone.quaternion.clone();
      }
    });
    bones.current = found;
    rest.current = rests;
    const scale = HAPHY_SCALE;
    model.position.set(0, 0, 0);
    model.scale.setScalar(scale);
    const parent = model.parent;
    parent?.remove(model);
    model.updateMatrixWorld(true);
    const fitted = new Box3().setFromObject(model);
    const measured = fitted.getSize(new Vector3()).y || 1;
    model.position.x -= (fitted.min.x + fitted.max.x) / 2;
    model.position.z -= (fitted.min.z + fitted.max.z) / 2;
    model.position.y -= fitted.min.y;
    parent?.add(model);
    if (typeof window !== "undefined") {
      (window as Window & { __haphy?: { measured: number; scale: number } }).__haphy = {
        measured,
        scale,
      };
    }
  }, [model]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    const actorGroup = actor.current;
    const bodyGroup = body.current;
    if (!actorGroup || !bodyGroup) return;

    if (!Number.isFinite(pos.current.x) || !Number.isFinite(pos.current.z)) {
      pos.current.x = HAPHY_HOME.x;
      pos.current.z = HAPHY_HOME.z;
      hop.current = 0;
    }

    let moving = false;
    if (reduced && target) {
      pos.current.x = target.x;
      pos.current.z = target.z;
      hop.current = 0;
      if (arrived.current !== target) {
        arrived.current = target;
        onArrive();
      }
    } else if (target) {
      const dx = target.x - pos.current.x;
      const dz = target.z - pos.current.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.045) {
        hop.current = 0;
        pos.current.x = target.x;
        pos.current.z = target.z;
        const goingHome = Math.hypot(target.x - HAPHY_HOME.x, target.z - HAPHY_HOME.z) < 0.02;
        const restYaw = goingHome ? HAPHY_YAW : pos.current.yaw;
        const yawGap = Math.atan2(Math.sin(restYaw - pos.current.yaw), Math.cos(restYaw - pos.current.yaw));
        if (Math.abs(yawGap) > 0.08) {
          pos.current.yaw += yawGap * Math.min(1, dt * 3);
        } else if (arrived.current !== target) {
          pos.current.yaw = restYaw;
          arrived.current = target;
          onArrive();
        }
      } else {
        moving = true;
        const yaw = Math.atan2(dx, dz);
        const deltaYaw = Math.atan2(Math.sin(yaw - pos.current.yaw), Math.cos(yaw - pos.current.yaw));
        const aligned = Math.abs(deltaYaw) < 0.22;
        pos.current.yaw += deltaYaw * Math.min(1, dt * (aligned ? 5 : 3.2));
        if (aligned || hop.current > 0.08) {
          hop.current = Math.min(1, hop.current + dt * 1.55);
          // Progress is concentrated in the airborne phase rather than sliding at rest.
          const stride = Math.max(0, Math.min(1, (hop.current - 0.16) / 0.66));
          const progress = stride * stride * (3 - 2 * stride);
          const step = Math.min(dist, Math.max(0, progress - travel.current) * 0.26);
          travel.current = progress;
          let nextX = pos.current.x + (dx / dist) * step;
          let nextZ = pos.current.z + (dz / dist) * step;
          const pushed = pushOutOfObstacles(nextX, nextZ);
          nextX = pushed.x;
          nextZ = pushed.z;
          if (!insideRug(nextX, nextZ)) {
            const clamped = clampToRug(nextX, nextZ);
            nextX = clamped.x;
            nextZ = clamped.z;
          }
          pos.current.x = nextX;
          pos.current.z = nextZ;
        }
        if (hop.current >= 1) {
          hop.current = 0;
          travel.current = 0;
        }
      }
    } else {
      hop.current = 0;
      travel.current = 0;
      arrived.current = null;
    }

    if (!moving) travel.current = 0;
    const now = time.current;
    if (!moving && now > idle.current.until) {
      const roll = Math.random();
      const mode = roll < 0.22 ? "sit" : roll < 0.40 ? "look" : roll < 0.57 ? "sniff" : roll < 0.78 ? "groom" : "settle";
      idle.current = {
        mode,
        until: now + (mode === "settle" ? 4.5 + Math.random() * 2 : mode === "groom" ? 3.1 : 1.5 + Math.random() * 2.4),
        start: now,
        look: (Math.random() - 0.5) * 0.42,
      };
    }
    const goalLook = !moving && idle.current.mode === "look" ? idle.current.look : 0;
    const goalSniff = !moving && idle.current.mode === "sniff" ? 1 : 0;
    const goalSettle = !moving && idle.current.mode === "settle" ? 1 : 0;
    const goalGroom = !moving && idle.current.mode === "groom" ? 1 : 0;
    const blend = 1 - Math.exp(-dt * 3.5);
    mood.current.groom += (goalGroom - mood.current.groom) * blend;
    mood.current.look += (goalLook - mood.current.look) * blend;
    mood.current.sniff += (goalSniff - mood.current.sniff) * blend;
    mood.current.settle += (goalSettle - mood.current.settle) * blend;

    const t = hop.current;
    const crouch = t > 0 && t < 0.24 ? Math.sin((t / 0.24) * Math.PI) : 0;
    const reach = t > 0.16 && t < 0.62 ? Math.sin(((t - 0.16) / 0.46) * Math.PI) : 0;
    const lift = t > 0.16 && t < 0.82 ? Math.sin(((t - 0.16) / 0.66) * Math.PI) : 0;
    const land = t > 0.68 ? Math.sin(((t - 0.68) / 0.32) * Math.PI) : 0;
    const breath = reduced || moving ? 0 : Math.sin(now * 1.7) * 0.026;
    const sniff = reduced ? 0 : mood.current.sniff * Math.sin(now * 9.5) * 0.07;
    const settle = reduced ? 0 : mood.current.settle;
    const groom = reduced ? 0 : mood.current.groom;
    const wash = (0.5 + 0.5 * Math.sin((now - idle.current.start) * 9)) * groom;

    actorGroup.position.set(pos.current.x, 0.032 + lift * 0.092, pos.current.z);
    actorGroup.rotation.y = pos.current.yaw;
    bodyGroup.position.y = -crouch * 0.012 - land * 0.009 - settle * 0.025;
    bodyGroup.scale.set(1 + settle * 0.035, 1 - settle * 0.06 - crouch * 0.035 + lift * 0.035, 1 + settle * 0.07);

    const pose = (name: string, rotX: number, rotY: number, rotZ: number) => {
      const bone = bones.current[name];
      const base = rest.current[name];
      if (!bone || !base) return;
      bone.quaternion.copy(base);
      if (rotY) {
        bendQ.current.setFromAxisAngle(AXIS_Y, rotY);
        bone.quaternion.multiply(bendQ.current);
      }
      if (rotX) {
        bendQ.current.setFromAxisAngle(AXIS_X, rotX);
        bone.quaternion.multiply(bendQ.current);
      }
      if (rotZ) {
        bendQ.current.setFromAxisAngle(AXIS_Z, rotZ);
        bone.quaternion.multiply(bendQ.current);
      }
    };

    const ear = reduced ? 0 : Math.sin(now * 0.7) * 0.025 + Math.sin(now * 2.7) * 0.016 + Math.pow(Math.max(0, Math.sin(now * 0.83)), 20) * 0.14;
    pose("Bone_002", breath + crouch * 0.24 + settle * 0.12 - lift * 0.08, 0, 0);
    pose("Bone_008", crouch * 0.22 + settle * 0.10 - lift * 0.06, 0, 0);
    pose("Bone_007", crouch * 0.16, 0, 0);
    pose("Bone_004", -0.24 -reach * 0.35 + land * 0.12 - groom * 0.45 - wash * 0.24 + settle * 0.14, 0, groom * 0.08);
    pose("Bone_006", -0.24 -reach * 0.35 + land * 0.12 - groom * 0.45 - (groom - wash) * 0.24 + settle * 0.14, 0, -groom * 0.08);
    pose("Bone_003", -0.18 + reach * 0.2 - groom * 0.33 + settle * 0.12, 0, 0);
    pose("Bone_005", -0.18 + reach * 0.2 - groom * 0.33 + settle * 0.12, 0, 0);
    pose("Bone_001", sniff - crouch * 0.22 + lift * 0.06 + settle * 0.17 + groom * 0.19 + wash * 0.08, reduced ? 0 : mood.current.look, 0);
    pose("Bone_010", crouch * 0.12, 0, ear + lift * 0.12);
    pose("Bone_012", crouch * 0.12, 0, -ear - lift * 0.12);
    pose("Bone_009", 0, 0, ear * 0.7 + lift * 0.16);
    pose("Bone_011", 0, 0, -ear * 0.7 - lift * 0.16);
  });

  return (
    <group ref={actor}>
      <group ref={body}>
        <primitive object={model} />
      </group>
    </group>
  );
}
