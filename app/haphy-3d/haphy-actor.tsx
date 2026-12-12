"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box3, Bone, Group, Mesh, Quaternion, Vector3 } from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { HAPHY_HOME, insideRug, pushOutOfObstacles } from "./layout-marks";

const AXIS_X = new Vector3(1, 0, 0);
const AXIS_Y = new Vector3(0, 1, 0);
const AXIS_Z = new Vector3(0, 0, 1);
const TURN = new Quaternion();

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
  const pos = useRef({ ...HAPHY_HOME, yaw: 0.4 });
  const hop = useRef(0);
  const time = useRef(0);
  const arrived = useRef<Spot | null>(null);
  const bendQ = useRef(new Quaternion());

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
    model.updateMatrixWorld(true);
    const bounds = new Box3();
    model.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      mesh.geometry.computeBoundingBox();
      const geoBox = mesh.geometry.boundingBox;
      if (!geoBox) return;
      bounds.union(geoBox.clone().applyMatrix4(mesh.matrixWorld));
    });
    const measured = bounds.getSize(new Vector3()).y || 1;
    // The rig deforms well beyond the bind-pose box, so the visual height needs a stronger scale.
    const scale = 0.22;
    model.scale.setScalar(scale);
    if (typeof window !== "undefined") {
      (window as Window & { __haphy?: { measured: number; scale: number } }).__haphy = {
        measured,
        scale,
      };
    }
    model.updateMatrixWorld(true);
    const fitted = new Box3();
    model.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh || !mesh.geometry?.boundingBox) return;
      fitted.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
    });
    model.position.x -= (fitted.min.x + fitted.max.x) / 2;
    model.position.z -= (fitted.min.z + fitted.max.z) / 2;
    model.position.y -= fitted.min.y;
  }, [model]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    const actorGroup = actor.current;
    const bodyGroup = body.current;
    if (!actorGroup || !bodyGroup) return;

    if (reduced && target) {
      pos.current.x = target.x;
      pos.current.z = target.z;
      if (arrived.current !== target) {
        arrived.current = target;
        onArrive();
      }
    } else if (target) {
      const dx = target.x - pos.current.x;
      const dz = target.z - pos.current.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.05 && hop.current === 0) {
        if (arrived.current !== target) {
          arrived.current = target;
          onArrive();
        }
      } else {
        const yaw = Math.atan2(dx, dz);
        const deltaYaw = Math.atan2(Math.sin(yaw - pos.current.yaw), Math.cos(yaw - pos.current.yaw));
        pos.current.yaw += deltaYaw * Math.min(1, dt * 9);
        if (Math.abs(deltaYaw) < 0.45 || hop.current > 0) {
          hop.current += dt * 1.8;
          const step = Math.min(dist, dt * 0.85);
          let nextX = pos.current.x + (dx / dist) * step;
          let nextZ = pos.current.z + (dz / dist) * step;
          const pushed = pushOutOfObstacles(nextX, nextZ);
          nextX = pushed.x;
          nextZ = pushed.z;
          if (!insideRug(nextX, nextZ)) {
            const rdx = nextX - 0.05;
            const rdz = nextZ - 0.2;
            const rd = Math.hypot(rdx, rdz) || 1;
            const limit = 1.05;
            nextX = 0.05 + (rdx / rd) * limit;
            nextZ = 0.2 + (rdz / rd) * limit;
          }
          pos.current.x = nextX;
          pos.current.z = nextZ;
        }
        if (hop.current >= 1) hop.current = 0;
      }
    } else {
      hop.current = 0;
      arrived.current = null;
    }

    const jump = hop.current > 0 ? Math.sin(Math.PI * hop.current) * 0.16 : 0;
    const compression = hop.current > 0 ? Math.sin(2 * Math.PI * hop.current) * 0.03 : 0;
    actorGroup.position.set(pos.current.x, 0, pos.current.z);
    actorGroup.rotation.y = pos.current.yaw;
    bodyGroup.position.y = jump;
    const breath = reduced ? 0 : Math.sin(time.current * 2.2) * 0.008;
    bodyGroup.scale.set(1 + compression, 1 - compression + breath, 1 + compression);

    const bend = (name: string, axis: Vector3, angle: number) => {
      const bone = bones.current[name];
      const base = rest.current[name];
      if (!bone || !base) return;
      bone.quaternion.copy(base);
      bendQ.current.setFromAxisAngle(axis, angle);
      bone.quaternion.multiply(bendQ.current);
    };
    const look = reduced ? 0 : Math.sin(time.current * 0.9) * 0.025;
    const ear = (reduced ? 0 : 0.025) * Math.sin(time.current * 2.5);
    bend("Bone_001", AXIS_Y, look);
    bend("Bone_010", AXIS_Z, ear + jump * 0.2);
    bend("Bone_012", AXIS_Z, -ear - jump * 0.2);
    bend("Bone_002", AXIS_X, jump * 0.12);
  });

  return (
    <group ref={actor}>
      <group ref={body}>
        <primitive object={model} />
      </group>
    </group>
  );
}
