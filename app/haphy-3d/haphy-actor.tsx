"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box3, Bone, Group, Mesh, Quaternion, SkinnedMesh, Vector3 } from "three";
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
  const model = useMemo(() => {
    const copy = cloneSkinned(scene);
    // Sculpt the existing weighted paw vertices, preserving UVs, fur texture,
    // skin weights and the original connected mesh. Do not attach fake feet.
    copy.traverse((object) => {
      const mesh = object as SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      const geometry = mesh.geometry.clone();
      const positions = geometry.getAttribute("position");
      const joints = geometry.getAttribute("skinIndex");
      const weights = geometry.getAttribute("skinWeight");
      if (!positions || !joints || !weights) return;
      const pawNames = ["Bone_003", "Bone_005"];
      const indices = pawNames.map(name => mesh.skeleton.bones.findIndex(bone => bone.name === name));
      const centers = [new Vector3(0.488, 0.102, 0.403), new Vector3(-0.199, 0.117, 0.575)];
      const forward = new Vector3(0.24, 0, 0.97).normalize();
      const p = new Vector3();
      const delta = new Vector3();
      for (let i = 0; i < positions.count; i++) {
        p.fromBufferAttribute(positions, i);
        const ids = [joints.getX(i), joints.getY(i), joints.getZ(i), joints.getW(i)];
        const ws = [weights.getX(i), weights.getY(i), weights.getZ(i), weights.getW(i)];
        for (let side = 0; side < 2; side++) {
          if (indices[side] < 0) continue;
          const w = ids.reduce((sum, id, k) => sum + (id === indices[side] ? ws[k] : 0), 0);
          if (w <= 0.001) continue;
          delta.copy(p).sub(centers[side]);
          // Shorter, rounder toes, with the heel and contact plane preserved.
          p.addScaledVector(forward, -0.20 * w * delta.dot(forward));
        }
        positions.setXYZ(i, p.x, p.y, p.z);
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      mesh.geometry = geometry;
    });
    return copy;
  }, [scene]);
  const actor = useRef<Group>(null);
  const body = useRef<Group>(null);
  const bones = useRef<Record<string, Bone>>({});
  const rest = useRef<Record<string, Quaternion>>({});
  const pos = useRef({ ...HAPHY_HOME, yaw: HAPHY_YAW });
  const hop = useRef(0);
  const stride = useRef<{ from: Spot; to: Spot } | null>(null);
  const pawRest = useRef<Record<string, Vector3>>({});
  const pawAxes = useRef<Record<string, Quaternion>>({});
  const pawOffset = useRef(new Vector3());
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
    model.updateMatrixWorld(true);
    // The GLB already has textured forepaws: joints 004/003 and 006/005.
    // Their bind-pose front direction is approximately (0.24, 0, 0.97).
    // Capture local joint translations and model-space axes before animation.
    const positions: Record<string, Vector3> = {};
    const axes: Record<string, Quaternion> = {};
    for (const name of ["Bone_004","Bone_003","Bone_006","Bone_005"]) {
      const bone = found[name];
      if (!bone?.parent) continue;
      positions[name] = bone.position.clone();
      axes[name] = bone.parent.getWorldQuaternion(new Quaternion()).invert();
    }
    pawRest.current = positions;
    pawAxes.current = axes;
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
      stride.current = null;
    }

    const settleAt = (point: Spot) => {
      pos.current.x = point.x;
      pos.current.z = point.z;
      hop.current = 0;
      stride.current = null;
    };
    let moving = false;
    if (reduced && target) {
      settleAt(target);
      if (arrived.current !== target) {
        arrived.current = target;
        onArrive();
      }
    } else if (target) {
      const destination = clampToRug(target.x, target.z);
      if (stride.current) {
        // Complete the whole stride, including the landing, before starting another.
        moving = true;
        hop.current = Math.min(1, hop.current + dt / 0.52);
        const flight = Math.max(0, Math.min(1, (hop.current - 0.17) / 0.65));
        const progress = flight * flight * (3 - 2 * flight);
        const { from, to } = stride.current;
        pos.current.x = from.x + (to.x - from.x) * progress;
        pos.current.z = from.z + (to.z - from.z) * progress;
        if (hop.current >= 1) settleAt(to);
      } else {
        const dx = destination.x - pos.current.x;
        const dz = destination.z - pos.current.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.035) {
          const home = Math.hypot(target.x - HAPHY_HOME.x, target.z - HAPHY_HOME.z) < 0.02;
          const desired = home ? HAPHY_YAW : pos.current.yaw;
          const angle = Math.atan2(Math.sin(desired-pos.current.yaw), Math.cos(desired-pos.current.yaw));
          pos.current.yaw += angle * (1-Math.exp(-dt*7));
          if (Math.abs(angle) < 0.06 && arrived.current !== target) {
            arrived.current = target;
            onArrive();
          }
        } else {
          const yaw = Math.atan2(dx,dz);
          const angle = Math.atan2(Math.sin(yaw-pos.current.yaw),Math.cos(yaw-pos.current.yaw));
          pos.current.yaw += angle * (1-Math.exp(-dt*8));
          if (Math.abs(angle) < 0.18) {
            const step = Math.min(dist, 0.20);
            const pushed = pushOutOfObstacles(pos.current.x+dx/dist*step, pos.current.z+dz/dist*step);
            const next = insideRug(pushed.x,pushed.z) ? pushed : clampToRug(pushed.x,pushed.z);
            const clearance = Math.hypot(next.x-pos.current.x,next.z-pos.current.z);
            const remaining = Math.hypot(destination.x-next.x,destination.z-next.z);
            if (clearance < 0.009 || remaining >= dist-0.004) {
              // A blocked rug click should finish gracefully instead of hopping in place.
              if (arrived.current !== target) { arrived.current=target; onArrive(); }
            } else {
              stride.current={from:{x:pos.current.x,z:pos.current.z},to:next};
              hop.current=0;
              moving=true;
            }
          }
        }
      }
    } else {
      hop.current=0;
      stride.current=null;
      arrived.current=null;
    }

    const now=time.current;
    const t=hop.current;
    const pulse=(start:number,end:number)=>t>start&&t<end?Math.sin((t-start)/(end-start)*Math.PI):0;
    const crouch=pulse(0,0.23);
    const lift=pulse(0.17,0.82);
    const reach=pulse(0.19,0.67);
    const land=pulse(0.72,1);
    const breath=reduced||moving?0:Math.sin(now*1.45)*0.009;
    const idleLook=reduced||moving?0:Math.sin(now*0.43)*0.045;

    actorGroup.position.set(pos.current.x, 0.047+lift*0.047,pos.current.z);
    actorGroup.rotation.y=pos.current.yaw;
    bodyGroup.position.y=0;
    bodyGroup.rotation.x=crouch*0.035-reach*0.055+land*0.035;
    bodyGroup.scale.set(1+crouch*0.012,1+breath-crouch*0.016+lift*0.012,1+reach*0.017);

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

    const ear=reduced?0:Math.sin(now*0.7)*0.017+Math.sin(now*2.1)*0.009;
    // Keep the imported rest posture, especially the forelegs. Avoid folding them into the chest.
    pose("Bone_002", breath+crouch*0.07-lift*0.035,0,0);
    pose("Bone_008", crouch*0.065-lift*0.035,0,0);
    pose("Bone_007", crouch*0.045,0,0);
    // Use the real skinned limbs, not detached geometry. In raw GLB units,
    // shift the upper forelegs forward and slightly inward, then extend the
    // distal paw joints to produce two distinct, grounded silhouettes.
    // Converting from the model's axes to each parent's rest axes preserves
    // the rig's original asymmetrical joint orientations and skin weights.
    const foreleg = (name:string, x:number, y:number, z:number) => {
      const bone=bones.current[name], base=pawRest.current[name], axes=pawAxes.current[name];
      if(!bone||!base||!axes) return;
      pose(name,0,0,0);
      pawOffset.current.set(x,y,z).applyQuaternion(axes);
      bone.position.copy(base).add(pawOffset.current);
    };
    // Both paws remain on the rug at rest. Lift/reach is synchronized with
    // the existing stride rather than swinging an unbound overlay.
    foreleg("Bone_004", 0.015, 0.005+reach*0.035, 0.19+reach*0.045);
    foreleg("Bone_006", 0.065, 0.005+reach*0.035, 0.17+reach*0.045);
    foreleg("Bone_003", -0.015, 0, -0.035+reach*0.025);
    foreleg("Bone_005", 0.015, 0, -0.025+reach*0.025);
    pose("Bone_001", -0.035+breath-crouch*0.06+lift*0.025,idleLook,0);
    pose("Bone_010",0,0,ear+lift*0.045);
    pose("Bone_012",0,0,-ear-lift*0.045);
    pose("Bone_009",0,0,ear*0.7+lift*0.065);
    pose("Bone_011",0,0,-ear*0.7-lift*0.065);
  });

  return (
    <group ref={actor}>
      <group ref={body}>
        <primitive object={model} />

      </group>
    </group>
  );
}
