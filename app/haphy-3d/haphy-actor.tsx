"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box3, Bone, Group, Mesh, Quaternion, Vector3 } from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { fiberNormal } from "./decor";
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
  const stride = useRef<{ from: Spot; to: Spot } | null>(null);
  const frontPaws = useRef<Group>(null);
  const pawNormal = useMemo(() => fiberNormal(), []);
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

    actorGroup.position.set(pos.current.x, 0.040+lift*0.047,pos.current.z);
    actorGroup.rotation.y=pos.current.yaw;
    bodyGroup.position.y=0;
    bodyGroup.rotation.x=crouch*0.035-reach*0.055+land*0.035;
    bodyGroup.scale.set(1+crouch*0.012,1+breath-crouch*0.016+lift*0.012,1+reach*0.017);
    if(frontPaws.current){
      frontPaws.current.position.set(0,reach*0.018,reach*0.025);
      frontPaws.current.rotation.x=-reach*0.12+land*0.06;
    }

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
    pose("Bone_004", 0.04-reach*0.12+land*0.045,0,0);
    pose("Bone_006", 0.04-reach*0.12+land*0.045,0,0);
    pose("Bone_003", 0.025+reach*0.055,0,0);
    pose("Bone_005", 0.025+reach*0.055,0,0);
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
        {/* Small fur-matched toe silhouettes extend the existing front legs, not a new character rig. */}
        <group ref={frontPaws}>
          {[-1,1].map(side=>(
            <mesh key={side} position={[side*0.052,0.034,0.172]} rotation={[-0.10,side*0.06,side*0.04]} scale={[0.035,0.034,0.061]} castShadow receiveShadow>
              <sphereGeometry args={[1,24,16]} />
              <meshStandardMaterial color="#d9d0c3" roughness={0.98} normalMap={pawNormal??undefined} normalScale={[0.25,0.25]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
