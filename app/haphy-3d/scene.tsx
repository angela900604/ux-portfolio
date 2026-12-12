"use client";

import { ContactShadows, Html, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, DepthOfField, Vignette } from "@react-three/postprocessing";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Box3,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  ShaderMaterial,
  Vector3,
} from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import {
  BunnyMug,
  CandleLantern,
  CreamRug,
  FramePortrait,
  GiftCluster,
  PillarCandle,
  RoomShell,
  SnowGlobe,
  Steam,
} from "./decor";
import { HaphyActor } from "./haphy-actor";

export type CameraShot = { position: [number, number, number]; target: [number, number, number] };

const FIRE_VERT = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.x += sin(uTime * 7.0 + position.y * 18.0) * 0.02;
    pos.y += sin(uTime * 5.0) * 0.01;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FIRE_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    float flame = smoothstep(0.0, 0.45, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
    float width = 0.18 + vUv.y * 0.35;
    float body = 1.0 - smoothstep(width, width + 0.12, abs(vUv.x - 0.5));
    float flicker = 0.75 + 0.25 * sin(uTime * 13.0 + vUv.y * 10.0);
    vec3 color = mix(vec3(1.0, 0.35, 0.05), vec3(1.0, 0.85, 0.4), vUv.y);
    gl_FragColor = vec4(color, flame * body * flicker);
  }
`;

function Fitted({
  url,
  height,
  maxSpan,
  position,
  rotation = [0, 0, 0],
  onClick,
}: {
  url: string;
  height: number;
  maxSpan?: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  onClick?: (event: { stopPropagation: () => void }) => void;
}) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => cloneSkinned(scene), [scene]);
  useLayoutEffect(() => {
    model.traverse((obj) => {
      const mesh = obj as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    const box = new Box3().setFromObject(model);
    const size = box.getSize(new Vector3());
    const span = maxSpan ?? height * 1.8;
    const scale = Math.min(height / (size.y || 1), span / Math.max(size.x, size.z, 0.001));
    model.scale.setScalar(scale);
    const fitted = new Box3().setFromObject(model);
    model.position.x -= (fitted.min.x + fitted.max.x) / 2;
    model.position.z -= (fitted.min.z + fitted.max.z) / 2;
    model.position.y -= fitted.min.y;
  }, [model, height]);

  return (
    <group position={position} rotation={rotation} onClick={onClick}>
      <primitive object={model} />
    </group>
  );
}

function Fire({ reduced }: { reduced: boolean }) {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 } },
        vertexShader: FIRE_VERT,
        fragmentShader: FIRE_FRAG,
      }),
    [],
  );
  const light = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!reduced) mat.uniforms.uTime.value += delta;
  });
  return (
    <group position={[1.48, 0.28, -1.22]}>
      <mesh material={mat}>
        <planeGeometry args={[0.42, 0.55]} />
      </mesh>
      <mesh material={mat} position={[0.08, 0.02, 0.02]} scale={[0.7, 0.8, 1]}>
        <planeGeometry args={[0.42, 0.55]} />
      </mesh>
      <group ref={light}>
        <pointLight color="#ff7a2e" intensity={reduced ? 2.2 : 2.6} distance={5.5} decay={2} />
      </group>
    </group>
  );
}

function Snow({ count, reduced }: { count: number; reduced: boolean }) {
  const geo = useMemo(() => {
    const geometry = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = -1.3 + Math.random() * 2.6;
      positions[i * 3 + 1] = Math.random() * 2.4;
      positions[i * 3 + 2] = -3.6 - Math.random() * 1.2;
      speeds[i] = 0.15 + Math.random() * 0.45;
    }
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.userData.speeds = speeds;
    return geometry;
  }, [count]);

  useFrame((_, delta) => {
    if (reduced) return;
    const attr = geo.getAttribute("position") as BufferAttribute;
    const speeds = geo.userData.speeds as Float32Array;
    for (let i = 0; i < count; i += 1) {
      let y = attr.getY(i) - speeds[i] * delta;
      let x = attr.getX(i) + Math.sin(y * 3 + i) * delta * 0.08;
      if (y < -0.1) {
        y = 2.2;
        x = -1.3 + Math.random() * 2.6;
      }
      attr.setX(i, x);
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  if (count === 0) return null;
  return (
    <points geometry={geo} position={[0.2, 0, 0]}>
      <pointsMaterial color="#eef5ff" size={0.025} transparent opacity={0.85} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function CameraRig({ shot }: { shot: CameraShot }) {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.set(...shot.position);
    camera.lookAt(...shot.target);
    if (typeof window !== "undefined") {
      (window as Window & { __cam?: number[] }).__cam = [
        Number(camera.position.z.toFixed(2)),
        Number(camera.fov.toFixed(1)),
      ];
    }
  });
  return null;
}

function TreeLights({ reduced }: { reduced: boolean }) {
  const lights = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        position: [-0.85 + Math.sin(i) * 0.28, 0.35 + (i % 5) * 0.28, -1.35 + Math.cos(i) * 0.2] as [
          number,
          number,
          number,
        ],
        phase: i,
      })),
    [],
  );
  const refs = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const twinkle = reduced ? 0.8 : 0.45 + Math.abs(Math.sin(clock.elapsedTime * 2.4 + i)) * 0.9;
      const material = mesh.material as { opacity: number };
      material.opacity = twinkle;
    });
  });
  return (
    <group>
      {lights.map((light, i) => (
        <mesh
          key={i}
          ref={(node) => {
            refs.current[i] = node;
          }}
          position={light.position}
        >
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ffd9a0" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function ChristmasRoom({
  ready,
  shot,
  reduced,
  mobile,
  haphyTarget,
  onHaphyArrive,
  onFrame,
  onBook,
  onRug,
  showLabels,
}: {
  ready: string[];
  shot: CameraShot;
  reduced: boolean;
  mobile: boolean;
  haphyTarget: { x: number; z: number } | null;
  onHaphyArrive: () => void;
  onFrame: () => void;
  onBook: () => void;
  onRug: (point: { x: number; z: number }) => void;
  showLabels: boolean;
}) {
  const has = (file: string) => ready.includes(file);
  return (
    <>
      <color attach="background" args={["#1a120e"]} />
      <fog attach="fog" args={["#1a120e", 7.5, 14]} />
      <hemisphereLight args={["#ffc9a0", "#3a241c", 0.45]} />
      <ambientLight intensity={0.16} color="#ffe0c2" />
      <directionalLight position={[-2.4, 2.4, -1.5]} intensity={0.55} color="#9db7e8" />
      <directionalLight
        position={[2.4, 3.4, 2.2]}
        intensity={1.15}
        color="#ffc093"
        castShadow
        shadow-mapSize={mobile ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0008}
      />
      <CameraRig shot={shot} />
      <RoomShell />
      <CreamRug />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.05, 0.03, 0.2]}
        onClick={(event) => {
          event.stopPropagation();
          onRug({ x: event.point.x, z: event.point.z });
        }}
      >
        <circleGeometry args={[1.22, 48]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <GiftCluster />
      <BunnyMug position={[1.32, 0.46, 1.05]} />
      <Steam position={[1.32, 0.52, 1.05]} />
      <CandleLantern position={[1.05, 0.42, 1.28]} />
      <PillarCandle position={[1.55, 0.95, -1.15]} />
      <SnowGlobe position={[1.15, 0, -0.95]} />
      {has("vintage-wooden-bookshelf.glb") && (
        <Fitted url="/haphy-3d/files/vintage-wooden-bookshelf.glb" height={1.7} maxSpan={1.1} position={[-1.65, 0, -0.35]} rotation={[0, 0.55, 0]} />
      )}
      {has("ornate-golden-picture-frame.glb") && (
        <Fitted
          url="/haphy-3d/files/ornate-golden-picture-frame.glb"
          height={0.32}
          position={[-1.92, 1.12, -0.45]}
          rotation={[0, Math.PI / 2, 0]}
          onClick={(event) => {
            event.stopPropagation();
            onFrame();
          }}
        />
      )}
      <FramePortrait />
      {has("red-brick-fireplace.glb") && (
        <Fitted url="/haphy-3d/files/red-brick-fireplace.glb" height={1.15} maxSpan={1.7} position={[1.45, 0, -1.85]} />
      )}
      <Fire reduced={reduced} />
      {has("cream-fabric-armchair.glb") && (
        <Fitted url="/haphy-3d/files/cream-fabric-armchair.glb" height={0.82} position={[1.85, 0, -0.45]} rotation={[0, -0.85, 0]} />
      )}
      {has("decorated-christmas-tree.glb") && (
        <Fitted url="/haphy-3d/files/decorated-christmas-tree.glb" height={1.55} maxSpan={1.15} position={[-1.15, 0, -1.45]} />
      )}
      <TreeLights reduced={reduced} />
      {has("round-wooden-coffee-table.glb") && (
        <Fitted url="/haphy-3d/files/round-wooden-coffee-table.glb" height={0.32} maxSpan={0.85} position={[1.7, 0, 1.45]} />
      )}
      {has("vintage-blue-gold-hardcover-book.glb") && (
        <Fitted
          url="/haphy-3d/files/vintage-blue-gold-hardcover-book.glb"
          height={0.16}
          maxSpan={0.28}
          position={[1.62, 0.36, 1.38]}
          rotation={[-Math.PI / 2, 0, 0.5]}
          onClick={(event) => {
            event.stopPropagation();
            onBook();
          }}
        />
      )}
      {has("wooden-window-and-curtains.glb") && (
        <Fitted url="/haphy-3d/files/wooden-window-and-curtains.glb" height={1.45} position={[0.45, 0, -2.05]} />
      )}
      <mesh position={[0.15, 1.15, -2.22]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshPhysicalMaterial color="#d5e4f5" transparent opacity={0.18} roughness={0.05} metalness={0.05} />
      </mesh>
      <mesh position={[0.15, 1.2, -3.4]}>
        <planeGeometry args={[3.2, 2.2]} />
        <meshBasicMaterial color={new Color("#1c3348")} />
      </mesh>
      <Snow count={reduced ? 0 : mobile ? 50 : 160} reduced={reduced} />
      {has("haphy-rigged.glb") && (
        <HaphyActor
          url="/haphy-3d/files/haphy-rigged.glb"
          target={haphyTarget}
          reduced={reduced}
          onArrive={onHaphyArrive}
        />
      )}
      <ContactShadows position={[0, 0.012, 0]} opacity={0.45} scale={10} blur={2.2} far={4} color="#2a1810" />
      {showLabels && (
        <>
          <Html position={[-1.35, 1.45, 0.15]} center zIndexRange={[20, 0]}>
            <button type="button" className="haphy-label" onClick={onFrame}>
              About Me
            </button>
          </Html>
          <Html position={[1.35, 0.72, 1.35]} center zIndexRange={[20, 0]}>
            <button type="button" className="haphy-label" onClick={onBook}>
              My Work
            </button>
          </Html>
        </>
      )}
      <EffectComposer multisampling={mobile ? 0 : 2}>
        <Bloom intensity={0.35} luminanceThreshold={0.72} luminanceSmoothing={0.3} mipmapBlur />
        {mobile || reduced ? null : <DepthOfField focusDistance={0.02} focalLength={0.04} bokehScale={1.4} />}
        <Vignette eskil={false} offset={0.15} darkness={0.55} />
      </EffectComposer>
    </>
  );
}
