"use client";

import { ContactShadows, Environment, Html, Lightformer, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  BrightnessContrast,
  DepthOfField,
  HueSaturation,
  N8AO,
  SMAA,
  Vignette,
} from "@react-three/postprocessing";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  AdditiveBlending,
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  ClampToEdgeWrapping,
  LinearFilter,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  NoColorSpace,
  PerspectiveCamera,
  PointLight,
  RepeatWrapping,
  ShaderMaterial,
  SRGBColorSpace,
} from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import {
  BunnyMug,
  CandleLantern,
  CreamRug,
  FramePortrait,
  GiftCluster,
  WindowNight,
  RoomShell,
  Steam,
} from "./decor";
import { HaphyActor } from "./haphy-actor";
import { PLACED, RUG, WINDOW_VIEW } from "./layout-marks";

export type CameraShot = {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
};

const FIRE_VERT = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float flicker = sin(uTime * 6.0 + position.y * 14.0) * 0.012;
    pos.x += flicker * (1.0 - uv.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FIRE_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  uniform sampler2D uNoise;
  uniform sampler2D uFlame;
  void main() {
    float n1 = texture2D(uNoise, vec2(vUv.x * 1.4, vUv.y * 0.65 - uTime * 0.55)).r;
    float n2 = texture2D(uNoise, vec2(vUv.x * 2.6 + 0.31, vUv.y * 1.15 - uTime * 0.95)).r;
    vec2 flameUv = vec2(vUv.x + (n1 - 0.5) * 0.28 * vUv.y, clamp(vUv.y + (n2 - 0.5) * 0.05, 0.0, 1.0));
    vec4 flame = texture2D(uFlame, flameUv);
    float mask = flame.a * smoothstep(0.02, 0.2, vUv.y) * (1.0 - smoothstep(0.78, 1.0, vUv.y));
    float heat = mask * (0.55 + 0.45 * n2);
    vec3 color = mix(vec3(0.72, 0.1, 0.02), vec3(1.0, 0.48, 0.08), smoothstep(0.12, 0.5, heat));
    color = mix(color, vec3(1.0, 0.86, 0.55), smoothstep(0.45, 0.9, heat));
    float alpha = smoothstep(0.06, 0.42, heat);
    if (alpha < 0.03) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

function noiseTexture() {
  const width = 128;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(width, height);
  const cell = 8;
  const cols = width / cell + 1;
  const rows = height / cell + 1;
  const lattice = Array.from({ length: cols * rows }, () => Math.random());
  const sample = (ix: number, iy: number) => lattice[(iy % rows) * cols + (ix % cols)];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const gx = x / cell;
      const gy = y / cell;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const tx = gx - x0;
      const ty = gy - y0;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const value =
        sample(x0, y0) * (1 - sx) * (1 - sy) +
        sample(x0 + 1, y0) * sx * (1 - sy) +
        sample(x0, y0 + 1) * (1 - sx) * sy +
        sample(x0 + 1, y0 + 1) * sx * sy;
      const index = (y * width + x) * 4;
      const channel = Math.floor(value * 255);
      image.data[index] = channel;
      image.data[index + 1] = channel;
      image.data[index + 2] = channel;
      image.data[index + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = NoColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  return texture;
}

function flameTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, 128, 256);
  const tongues = [
    { x: 64, y: 230, rx: 34, ry: 120 },
    { x: 42, y: 214, rx: 22, ry: 86 },
    { x: 88, y: 210, rx: 20, ry: 78 },
    { x: 64, y: 236, rx: 16, ry: 48 },
  ];
  tongues.forEach((tongue) => {
    const gradient = ctx.createLinearGradient(tongue.x, tongue.y, tongue.x, tongue.y - tongue.ry * 1.6);
    gradient.addColorStop(0, "rgba(180, 30, 0, 0)");
    gradient.addColorStop(0.18, "rgba(255, 72, 8, 0.9)");
    gradient.addColorStop(0.48, "rgba(255, 150, 32, 0.72)");
    gradient.addColorStop(0.78, "rgba(255, 220, 150, 0.35)");
    gradient.addColorStop(1, "rgba(255, 245, 220, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(tongue.x, tongue.y - tongue.ry * 0.45, tongue.rx, tongue.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  const core = ctx.createRadialGradient(64, 205, 2, 64, 190, 36);
  core.addColorStop(0, "rgba(255, 250, 230, 0.95)");
  core.addColorStop(0.45, "rgba(255, 190, 70, 0.55)");
  core.addColorStop(1, "rgba(255, 120, 20, 0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.ellipse(64, 198, 20, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  return texture;
}

function Fitted({
  url,
  scale,
  position,
  rotation = [0, 0, 0],
  onClick,
  emphasize = false,
  onHover,
}: {
  url: string;
  /** Uniform scale from the measured raw bounding box onto the room plan. */
  scale: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  onClick?: (event: { stopPropagation: () => void }) => void;
  emphasize?: boolean;
  onHover?: (hot: boolean) => void;
}) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => cloneSkinned(scene), [scene]);
  const [hot, setHot] = useState(false);
  const mats = useRef<MeshStandardMaterial[]>([]);
  useLayoutEffect(() => {
    model.traverse((obj) => {
      const mesh = obj as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const material = mesh.material as MeshStandardMaterial;
        if (material?.isMeshStandardMaterial) {
          material.envMapIntensity = material.metalness > 0.45 ? 0.8 : 0.35;
          if (material.metalness < 0.25 && material.roughness < 0.45) material.roughness = 0.58;
          if (material.normalMap) material.normalScale.set(0.65, 0.65);
          mats.current.push(material);
        }
      }
    });
    model.position.set(0, 0, 0);
    model.rotation.set(0, 0, 0);
    model.scale.setScalar(scale);
    const parent = model.parent;
    parent?.remove(model);
    model.updateMatrixWorld(true);
    const fitted = new Box3().setFromObject(model);
    model.position.x -= (fitted.min.x + fitted.max.x) / 2;
    model.position.z -= (fitted.min.z + fitted.max.z) / 2;
    model.position.y -= fitted.min.y;
    parent?.add(model);
  }, [model, scale]);

  const active = hot || emphasize;
  useFrame(() => {
    for (const material of mats.current) {
      material.emissive.set(active ? "#e7c27a" : "#000000");
      material.emissiveIntensity = active ? (emphasize ? 0.7 : 0.32) : 0;
    }
  });

  return (
    <group
      name={`fit-${url.split("/").pop()}`}
      position={position}
      rotation={rotation}
      onClick={onClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHot(true);
        onHover?.(true);
        document.body.style.cursor = onClick ? "pointer" : "auto";
      }}
      onPointerOut={() => {
        setHot(false);
        onHover?.(false);
        document.body.style.cursor = "auto";
      }}
    >
      <primitive object={model} />
      {active ? <pointLight color="#f0c56a" intensity={emphasize ? 0.55 : 0.22} distance={0.7} position={[0, 0.12, 0.12]} /> : null}
    </group>
  );
}

function Fire({ reduced }: { reduced: boolean }) {
  const noise = useMemo(() => noiseTexture(), []);
  const flame = useMemo(() => flameTexture(), []);
  const mat = useMemo(() => {
    if (!noise || !flame) return null;
    return new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uNoise: { value: noise },
        uFlame: { value: flame },
      },
      vertexShader: FIRE_VERT,
      fragmentShader: FIRE_FRAG,
    });
  }, [noise, flame]);
  const embers = useMemo(() => {
    const geometry = new BufferGeometry();
    const positions = new Float32Array(18 * 3);
    const speeds = new Float32Array(18);
    for (let i = 0; i < 18; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 0.16;
      positions[i * 3 + 1] = Math.random() * 0.28;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
      speeds[i] = 0.12 + Math.random() * 0.2;
    }
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.userData.speeds = speeds;
    return geometry;
  }, []);
  const light = useRef<PointLight>(null);
  useFrame((_, delta) => {
    if (!mat || reduced) return;
    mat.uniforms.uTime.value += delta;
    if (light.current) {
      light.current.intensity = 1.35 + Math.sin(mat.uniforms.uTime.value * 11) * 0.16 + Math.sin(mat.uniforms.uTime.value * 23) * 0.05;
    }
    const attr = embers.getAttribute("position") as BufferAttribute;
    const speeds = embers.userData.speeds as Float32Array;
    for (let i = 0; i < 18; i += 1) {
      let y = attr.getY(i) + speeds[i] * delta;
      if (y > 0.22) {
        y = 0.02;
        attr.setX(i, (Math.random() - 0.5) * 0.1);
      }
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });
  if (!mat) return null;
  return (
    <group position={[1.5, 0.22, -1.02]}>
      <mesh material={mat} position={[0, 0.04, 0]}>
        <planeGeometry args={[0.16, 0.24]} />
      </mesh>
      <mesh material={mat} position={[0.025, 0.05, 0.01]} rotation={[0, 0.8, 0]} scale={[0.72, 0.86, 1]}>
        <planeGeometry args={[0.16, 0.24]} />
      </mesh>
      <mesh material={mat} position={[-0.02, 0.03, 0.01]} rotation={[0, -0.7, 0]} scale={[0.6, 0.74, 1]}>
        <planeGeometry args={[0.16, 0.24]} />
      </mesh>
      <points geometry={embers}>
        <pointsMaterial color="#ffb15a" size={0.012} transparent opacity={0.7} depthWrite={false} sizeAttenuation />
      </points>
      <pointLight ref={light} color="#ffc48a" intensity={reduced ? 0.9 : 1.35} distance={2.4} decay={2} position={[0, 0.06, 0.08]} />
    </group>
  );
}

function Snow({ count, reduced }: { count: number; reduced: boolean }) {
  const geo = useMemo(() => {
    const geometry = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = WINDOW_VIEW.x + (Math.random() - 0.5) * WINDOW_VIEW.w * 0.7;
      positions[i * 3 + 1] = WINDOW_VIEW.y + (Math.random() - 0.5) * WINDOW_VIEW.h * 0.7;
      positions[i * 3 + 2] = WINDOW_VIEW.z - 0.02 - Math.random() * 0.08;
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
      if (y < WINDOW_VIEW.y - WINDOW_VIEW.h * 0.38) {
        y = WINDOW_VIEW.y + WINDOW_VIEW.h * 0.34;
        x = WINDOW_VIEW.x + (Math.random() - 0.5) * WINDOW_VIEW.w * 0.7;
      }
      attr.setX(i, x);
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  const sprite = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const gradient = ctx.createRadialGradient(32, 32, 2, 32, 30, 28);
    gradient.addColorStop(0, "rgba(255,255,255,0.9)");
    gradient.addColorStop(0.45, "rgba(236,244,255,0.45)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(32, 34, 10, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);

  if (count === 0 || !sprite) return null;
  return (
    <points geometry={geo}>
      <pointsMaterial
        map={sprite}
        color="#f4f7ff"
        size={0.045}
        transparent
        opacity={0.75}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function CameraRig({ shot }: { shot: CameraShot }) {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.set(...shot.position);
    camera.lookAt(...shot.target);
    if (camera instanceof PerspectiveCamera) {
      let changed = false;
      if (shot.fov && Math.abs(camera.fov - shot.fov) > 0.05) {
        camera.fov = shot.fov;
        changed = true;
      }
      if (camera.far !== 24) {
        camera.near = 0.08;
        camera.far = 24;
        changed = true;
      }
      if (changed) camera.updateProjectionMatrix();
    }
  });
  return null;
}

function TreeLights({ reduced }: { reduced: boolean }) {
  const lights = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        position: [
          -0.95 + Math.cos(i * 2.4) * (0.36 * (1 - (i % 7) / 8)),
          0.32 + (i % 7) * 0.2,
          -0.15 + Math.sin(i * 2.4) * (0.32 * (1 - (i % 7) / 8)),
        ] as [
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
          <meshBasicMaterial color="#ffe1b0" transparent opacity={0.8} />
        </mesh>
      ))}
      <pointLight position={[-0.95, 0.95, -0.12]} color="#ffd7a4" intensity={0.85} distance={2.4} decay={2} />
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
  emphasizeBook,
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
  emphasizeBook: boolean;
}) {
  const has = (file: string) => ready.includes(file);
  const [frameHot, setFrameHot] = useState(false);
  return (
    <>
      <color attach="background" args={["#1b1614"]} />
      <fog attach="fog" args={["#1b1614", 10, 18]} />
      <hemisphereLight args={["#ffe6c8", "#6a4634", 0.58]} />
      <ambientLight intensity={0.16} color="#fff1e0" />
      <directionalLight position={[-1.1, 2.4, -2.4]} intensity={0.55} color="#c5d6ee" />
      <directionalLight
        position={[-1.2, 3.2, 2.2]}
        intensity={0.82}
        color="#fff1d8"
        castShadow
        shadow-mapSize={mobile ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-near={0.4}
        shadow-camera-far={9}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <directionalLight position={[2.4, 1.5, -0.8]} intensity={0.22} color="#ffc49a" />
      <pointLight position={[0.05, 1.05, 1.35]} intensity={0.7} color="#fff6ec" distance={2.4} decay={2} />
      <pointLight position={[-0.55, 1.25, -1.2]} intensity={0.38} color="#b7c8e4" distance={2.2} decay={2} />
      <Environment frames={1} resolution={256} environmentIntensity={0.42}>
        <Lightformer intensity={1.6} color="#ffd8b4" position={[1.8, 1.1, -1.2]} scale={[1.8, 1.1, 1]} />
        <Lightformer intensity={1.15} color="#a9c0de" position={[-0.8, 1.7, -2.2]} scale={[1.4, 1.2, 1]} />
        <Lightformer intensity={0.4} color="#fff4ea" position={[0, 2.5, 1.2]} scale={[3.2, 0.5, 1]} />
      </Environment>
      <CameraRig shot={shot} />
      <RoomShell />
      <CreamRug />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[RUG.x, 0.03, RUG.z]}
        onClick={(event) => {
          event.stopPropagation();
          onRug({ x: event.point.x, z: event.point.z });
        }}
      >
        <circleGeometry args={[RUG.radius, 64]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <GiftCluster />
      <BunnyMug position={[0.62, 0.44, 1.42]} />
      <Steam position={[0.62, 0.53, 1.42]} />
      <CandleLantern position={[0.74, 0.44, 1.22]} />
      <group position={[-0.2, 0.0, 2.42]} rotation={[0, 0.6, 0]}>
        <mesh position={[0, 0.025, 0]} castShadow>
          <boxGeometry args={[0.24, 0.045, 0.17]} />
          <meshStandardMaterial color="#6e4b34" roughness={0.72} />
        </mesh>
        <mesh position={[0.03, 0.065, 0.01]} rotation={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.2, 0.032, 0.15]} />
          <meshStandardMaterial color="#8d3e34" roughness={0.66} />
        </mesh>
        <mesh position={[-0.18, 0.07, 0.02]} rotation={[0.5, 0.4, 0.4]}>
          <planeGeometry args={[0.16, 0.09]} />
          <meshStandardMaterial color="#3f6b3c" roughness={0.85} side={DoubleSide} />
        </mesh>
      </group>
      {has("vintage-wooden-bookshelf.glb") && (
        <Fitted url="/haphy-3d/files/vintage-wooden-bookshelf.glb" {...PLACED.bookshelf} />
      )}
      {has("ornate-golden-picture-frame.glb") && (
        <Fitted
          url="/haphy-3d/files/ornate-golden-picture-frame.glb"
          {...PLACED.frame}
          onHover={setFrameHot}
          onClick={(event) => {
            event.stopPropagation();
            onFrame();
          }}
        />
      )}
      <FramePortrait />
      {has("red-brick-fireplace.glb") && (
        <Fitted url="/haphy-3d/files/red-brick-fireplace.glb" {...PLACED.fireplace} />
      )}
      <Fire reduced={reduced} />
      {has("cream-fabric-armchair.glb") && (
        <Fitted url="/haphy-3d/files/cream-fabric-armchair.glb" {...PLACED.chair} />
      )}
      {has("decorated-christmas-tree.glb") && (
        <Fitted url="/haphy-3d/files/decorated-christmas-tree.glb" {...PLACED.tree} />
      )}
      <TreeLights reduced={reduced} />
      {has("round-wooden-coffee-table.glb") && (
        <Fitted url="/haphy-3d/files/round-wooden-coffee-table.glb" {...PLACED.table} />
      )}
      {has("vintage-blue-gold-hardcover-book.glb") && (
        <Fitted
          url="/haphy-3d/files/vintage-blue-gold-hardcover-book.glb"
          {...PLACED.book}
          emphasize={emphasizeBook}
          onClick={(event) => {
            event.stopPropagation();
            onBook();
          }}
        />
      )}
      {has("wooden-window-and-curtains.glb") && (
        <Fitted url="/haphy-3d/files/wooden-window-and-curtains.glb" {...PLACED.window} />
      )}
      <WindowNight />
      <Snow count={reduced ? 0 : mobile ? 40 : 90} reduced={reduced} />
      {has("haphy-rigged.glb") && (
        <HaphyActor
          url="/haphy-3d/files/haphy-rigged.glb"
          target={haphyTarget}
          reduced={reduced}
          onArrive={onHaphyArrive}
        />
      )}
      <ContactShadows position={[0, 0.008, 0.15]} opacity={0.32} scale={8} blur={2.6} far={3.2} color="#1c120e" />
      {showLabels && (
        <>
          <Html position={[-0.58, 1.18, 0.82]} center zIndexRange={[20, 0]}>
            <button type="button" className={frameHot ? "haphy-label" : "haphy-label haphy-label-quiet"} onClick={onFrame}>
              About Me
            </button>
          </Html>
          <Html position={[0.62, 0.62, 1.42]} center zIndexRange={[20, 0]}>
            <button type="button" className="haphy-label" onClick={onBook} aria-label="My Work, opens the portfolio in a new tab">
              My Work
            </button>
          </Html>
        </>
      )}
      <EffectComposer multisampling={mobile ? 0 : 4} enableNormalPass={false}>
        {mobile ? <SMAA /> : null}
        {mobile ? null : (
          <N8AO halfRes quality="medium" aoRadius={0.35} intensity={1.15} distanceFalloff={0.8} color="#2a1c16" />
        )}
        <Bloom intensity={0.16} luminanceThreshold={0.82} luminanceSmoothing={0.28} mipmapBlur />
        {mobile || reduced ? null : <DepthOfField focusDistance={0.09} focalLength={0.022} bokehScale={0.85} />}
        <HueSaturation hue={0.01} saturation={-0.05} />
        <BrightnessContrast brightness={0.03} contrast={0.05} />
        <Vignette eskil={false} offset={0.22} darkness={0.32} />
      </EffectComposer>
    </>
  );
}
