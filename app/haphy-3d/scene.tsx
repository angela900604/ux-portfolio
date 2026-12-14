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
  Vector3,
  Raycaster,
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
  CinematicForeground,
  fiberNormal,
  WickFlame,
  AboutScrapbook,
  GiftCluster,
  WindowNight,
  RoomShell,
  Steam,
} from "./decor";
import { HaphyActor } from "./haphy-actor";
import { ABOUT_BOOK, PLACED, RUG, WINDOW_VIEW } from "./layout-marks";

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
    color = mix(color, vec3(1.0, 0.86, 0.55), smoothstep(0.62, 1.0, heat));
    float alpha = smoothstep(0.06, 0.42, heat);
    if (alpha < 0.03) discard;
    gl_FragColor = vec4(color, alpha * 0.75);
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

function FairyLights({ positions, reduced }: { positions: [number,number,number][]; reduced: boolean }) {
  const materials = useMemo(()=>[0,1,2].map(i=>new MeshStandardMaterial({color:"#ffe8b8",emissive:i===1?"#ffd28a":"#ffb74e",emissiveIntensity:2.3,toneMapped:false})),[]);
  useFrame(({clock})=>{ if(!reduced) materials.forEach((material,i)=>{material.emissiveIntensity=2.1+Math.sin(clock.elapsedTime*(1.4+i*.28)+i*2.1)*0.65;}); });
  return <group>
    {positions.map((pos,i)=><mesh key={i} position={pos} material={materials[i%3]} raycast={()=>{}}><sphereGeometry args={[0.0065,5,5]} /></mesh>)}
  </group>;
}

function Fitted({
  url,
  scale,
  position,
  rotation = [0, 0, 0],
  onClick,
  emphasize = false,
  onHover,
  onShelfReady,
  reduced = false,
}: {
  url: string;
  /** Uniform scale from the measured raw bounding box onto the room plan. */
  scale: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  onClick?: (event: { stopPropagation: () => void }) => void;
  emphasize?: boolean;
  onHover?: (hot: boolean) => void;
  onShelfReady?: (position:[number,number,number])=>void;
  reduced?: boolean;
}) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => {
    const copy = cloneSkinned(scene);
    // Interactive materials must be instance-local: never brighten shared GLTF assets.
    if(onClick) copy.traverse(obj=>{
      const mesh=obj as Mesh;
      if(mesh.isMesh) mesh.material=Array.isArray(mesh.material)?mesh.material.map(m=>m.clone()):mesh.material.clone();
    });
    return copy;
  }, [scene, Boolean(onClick)]);
  const [hot, setHot] = useState(false);
  const chair = url.includes("armchair");
  const tree = url.includes("christmas-tree");
  const [fairyLights, setFairyLights] = useState<[number,number,number][]>([]);
  const textile = useMemo(() => chair ? fiberNormal() : null, [chair]);
  useLayoutEffect(() => {
    model.traverse((obj) => {
      const mesh = obj as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const material = mesh.material as MeshStandardMaterial;
        if (material?.isMeshStandardMaterial) {
          material.envMapIntensity = material.metalness > 0.45 ? 1.05 : 0.58;
          if (material.metalness < 0.25 && material.roughness < 0.45) material.roughness = 0.48;
          if (material.normalMap) material.normalScale.set(0.65, 0.65);
          if (chair) {
            material.roughness = Math.max(material.roughness, 0.86);
            if (material.normalMap) material.normalScale.set(0.95, 0.95);
            else if (textile) { material.normalMap = textile; material.normalScale.set(0.35, 0.35); material.needsUpdate = true; }
          }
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
    if(tree){
      model.updateMatrixWorld(true);
      const ray = new Raycaster();
      const lights: [number,number,number][] = [];
      // Sample the actual front-facing tree surface rather than floating lights in a cone.
      for(let row=0;row<12;row++){
        const y=0.26+row*0.105;
        const half=0.43*(1-y/1.75);
        for(let col=0;col<5;col++){
          const x=((col-2)/2)*half + Math.sin(row*2.7+col)*0.035;
          ray.set(new Vector3(x,y,1.5),new Vector3(0,0,-1));
          const hit=ray.intersectObject(model,true)[0];
          if(hit) lights.push([hit.point.x,hit.point.y,hit.point.z+0.009]);
        }
      }
      setFairyLights(lights);
    }
    if(onShelfReady){
      // Raycast the fitted furniture, not a synthetic shelf. Pick a flat
      // supporting patch and enough vertical clearance for the upright journal.
      model.updateMatrixWorld(true);
      const ray=new Raycaster();
      const samples=(x:number,z:number)=>{
        ray.set(new Vector3(x,2.2,z),new Vector3(0,-1,0));
        return ray.intersectObject(model,true).map(h=>h.point.y);
      };
      let best:{x:number;y:number;z:number;score:number}|null=null;
      for(const x of [-.26,-.10,.08,.24])for(const z of [.065,.12]){
        const center=samples(x,z);
        const sides=[samples(x-.075,z),samples(x+.075,z),samples(x,z-.028),samples(x,z+.028)];
        for(const y of center){
          if(y<.46||y>1.80)continue;
          if(center.some(v=>v>y+.012&&v<y+.25))continue;
          if(sides.some(list=>!list.some(v=>Math.abs(v-y)<.018)||list.some(v=>v>y+.02&&v<y+.25)))continue;
          const score=Math.abs(y-.98)*1.8+Math.abs(x-.10)*.3+Math.abs(z-.10);
          if(!best||score<best.score)best={x,y,z,score};
        }
      }
      // If the shelves are full, use a real top-facing hit on the upper board.
      if(!best){
        const y=samples(0,.02)[0];
        if(Number.isFinite(y))best={x:0,y,z:.02,score:10};
      }
      if(best){
        const local=new Vector3(best.x,best.y+.003,best.z);
        local.applyAxisAngle(new Vector3(0,1,0),rotation[1]);
        local.add(new Vector3(...position));
        onShelfReady([local.x,local.y,local.z]);
      }
    }
    parent?.add(model);
  }, [model, scale, chair, textile, tree, onShelfReady, position[0], position[1], position[2], rotation[1]]);

  const active = Boolean(onClick) && (hot || emphasize);
  useFrame((_,dt)=>{
    if(!onClick)return;
    const amount=active?.48:.27;
    model.traverse(obj=>{
      const mesh=obj as Mesh;
      if(!mesh.isMesh)return;
      for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
        if(!(m instanceof MeshStandardMaterial))continue;
        m.emissive.set("#e2d6c8");
        m.emissiveIntensity=reduced?amount:m.emissiveIntensity+(amount-m.emissiveIntensity)*(1-Math.exp(-Math.min(dt,.1)*10));
      }
    });
  });

  return (
    <group
      name={`fit-${url.split("/").pop()}`}
      position={position}
      rotation={rotation}
      onClick={onClick}
      onPointerOver={(event) => {
        if (!onClick) return;
        event.stopPropagation();
        setHot(true);
        onHover?.(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (!onClick) return;
        setHot(false);
        onHover?.(false);
        document.body.style.cursor = "auto";
      }}
    >
      <primitive object={model} />
      {tree && <FairyLights positions={fairyLights} reduced={reduced} />}
      {onClick && <pointLight color="#fff0d7" intensity={active?.20:.10} distance={0.48} decay={2} position={[0,0.14,0.12]} />}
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
      light.current.intensity = 2.0 + Math.sin(mat.uniforms.uTime.value * 11) * 0.28 + Math.sin(mat.uniforms.uTime.value * 23) * 0.05;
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
    <group position={PLACED.fireplace.position} rotation={PLACED.fireplace.rotation}>
      {/* Fire lives inside the recessed central opening, behind the front grate. */}
      <group position={[0, 0.34, -0.025]}>
      <mesh material={mat} position={[0, 0.095, 0.025]}>
        <planeGeometry args={[0.37, 0.45]} />
      </mesh>
      <mesh material={mat} position={[0.10, 0.065, 0.018]} rotation={[0, 0.8, 0]} scale={[0.72, 0.86, 1]}>
        <planeGeometry args={[0.16, 0.24]} />
      </mesh>
      <mesh material={mat} position={[-0.10, 0.075, 0.018]} rotation={[0, -0.7, 0]} scale={[0.6, 0.74, 1]}>
        <planeGeometry args={[0.16, 0.24]} />
      </mesh>
      <points geometry={embers}>
        <pointsMaterial color="#ffb15a" size={0.012} transparent opacity={0.7} depthWrite={false} sizeAttenuation />
      </points>
      <pointLight ref={light} color="#ffb66e" intensity={reduced ? 1.8 : 2.0} distance={3.1} decay={2} position={[0, 0.06, 0.21]} />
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
      positions[i * 3] = WINDOW_VIEW.x + (Math.random() - 0.5) * WINDOW_VIEW.w * 0.94;
      positions[i * 3 + 1] = WINDOW_VIEW.y + (Math.random() - 0.5) * WINDOW_VIEW.h * 0.94;
      positions[i * 3 + 2] = WINDOW_VIEW.z + 0.006 + Math.random() * 0.022;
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
      const halfWidth = WINDOW_VIEW.w * 0.47;
      let x = Math.max(WINDOW_VIEW.x - halfWidth, Math.min(WINDOW_VIEW.x + halfWidth, attr.getX(i) + Math.sin(y * 3 + i) * delta * 0.045));
      if (y < WINDOW_VIEW.y - WINDOW_VIEW.h * 0.47) {
        y = WINDOW_VIEW.y + WINDOW_VIEW.h * 0.47;
        x = WINDOW_VIEW.x + (Math.random() - 0.5) * WINDOW_VIEW.w * 0.94;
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
    ctx.ellipse(32, 32, 23, 23, 0, 0, Math.PI * 2);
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
        size={0.034}
        transparent
        opacity={0.95}
        toneMapped={false}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function CameraRig({ shot, reduced }: { shot: CameraShot; reduced: boolean }) {
  const { camera } = useThree();
  const focus = useRef(new Vector3(...shot.target));
  const destination = useMemo(() => new Vector3(...shot.position), [shot]);
  const lookDestination = useMemo(() => new Vector3(...shot.target), [shot]);
  useFrame((_, delta) => {
    const ease = reduced ? 1 : 1 - Math.exp(-5.2 * Math.min(delta, 0.1));
    camera.position.lerp(destination, ease);
    focus.current.lerp(lookDestination, ease);
    camera.lookAt(focus.current);
    if (camera instanceof PerspectiveCamera) {
      let changed = false;
      if (shot.fov && Math.abs(camera.fov - shot.fov) > 0.05) {
        camera.fov += (shot.fov - camera.fov) * ease;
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

export function ChristmasRoom({
  ready,
  shot,
  reduced,
  mobile,
  onFrame,
  onJournalPosition,
  onBook,
  showLabels,
  emphasizeBook,
  allowHaphyMove,
}: {
  ready: string[];
  shot: CameraShot;
  reduced: boolean;
  mobile: boolean;
  onFrame: () => void;
  onJournalPosition?: (position:[number,number,number])=>void;
  onBook: () => void;
  showLabels: boolean;
  emphasizeBook: boolean;
  allowHaphyMove: boolean;
}) {
  const has = (file: string) => ready.includes(file);
  const [frameHot, setFrameHot] = useState(false);
  const [journalPosition,setJournalPosition]=useState<[number,number,number]|null>(null);
  useLayoutEffect(()=>{if(journalPosition)onJournalPosition?.(journalPosition);},[journalPosition,onJournalPosition]);
  const [workHot,setWorkHot]=useState(false);
  const [giftHot,setGiftHot]=useState(false);
  const openShop=()=>window.open("https://www.etsy.com/shop/HaphyLiving","_blank","noopener,noreferrer");
  const [haphyTarget,setHaphyTarget]=useState<{x:number;z:number}|null>(null);
  return (
    <>
      <color attach="background" args={["#1b1614"]} />
      <fog attach="fog" args={["#1b1614", 10, 18]} />
      <hemisphereLight args={["#fff0df", "#79614f", 0.49]} />
      <ambientLight intensity={0.15} color="#fff1e0" />
      <directionalLight position={[-1.1, 2.4, -2.4]} intensity={0.68} color="#b9d4f4" />
      <directionalLight
        position={[-1.2, 3.2, 2.2]}
        intensity={1.34}
        color="#ffe7c9"
        castShadow
        shadow-mapSize={mobile ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.018}
        shadow-radius={3}
        shadow-camera-near={0.4}
        shadow-camera-far={9}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <directionalLight position={[2.4, 1.5, -0.8]} intensity={0.36} color="#ffc49a" />
      <pointLight position={[0.05, 1.35, 1.35]} intensity={0.75} color="#ffe4c4" distance={2.8} decay={2} />
      <pointLight position={[-1.58, 1.12, 0.71]} intensity={0.20} color="#ffc07c" distance={1.6} decay={2} />
      <pointLight position={[1.18, 0.65, 1.42]} intensity={0.48} color="#ffb96e" distance={1.7} decay={2} />
      <pointLight position={[WINDOW_VIEW.x, WINDOW_VIEW.y, -1.55]} intensity={0.38} color="#b7c8e4" distance={2.2} decay={2} />
      <Environment frames={1} resolution={256} environmentIntensity={0.62}>
        <Lightformer intensity={1.6} color="#ffd8b4" position={[1.8, 1.1, -1.2]} scale={[1.8, 1.1, 1]} />
        <Lightformer intensity={1.15} color="#a9c0de" position={[-0.8, 1.7, -2.2]} scale={[1.4, 1.2, 1]} />
        <Lightformer intensity={0.4} color="#fff4ea" position={[0, 2.5, 1.2]} scale={[3.2, 0.5, 1]} />
      </Environment>
      <CameraRig shot={shot} reduced={reduced} />
      <RoomShell />
      {!mobile && <CinematicForeground />}
      <CreamRug mobile={mobile} />
      <mesh rotation={[-Math.PI/2,0,0]} position={[RUG.x,.046,RUG.z]}
        onClick={event=>{if(!allowHaphyMove)return;event.stopPropagation();setHaphyTarget({x:event.point.x,z:event.point.z});}}
        onPointerOver={()=>{if(allowHaphyMove)document.body.style.cursor="pointer";}}
        onPointerOut={()=>{document.body.style.cursor="auto";}}>
        <circleGeometry args={[RUG.radius,64]}/>
        <meshBasicMaterial transparent opacity={0} depthWrite={false}/>
      </mesh>
      <group name="haphy-shop-gifts" position={[-0.12,0,0.17]}
        onClick={event=>{if(!showLabels)return;event.stopPropagation();openShop();}}
        onPointerOver={event=>{if(!showLabels)return;event.stopPropagation();setGiftHot(true);document.body.style.cursor="pointer";}}
        onPointerOut={()=>{setGiftHot(false);document.body.style.cursor="auto";}}>
        <GiftCluster hot={giftHot&&showLabels} />
        <pointLight position={[-0.65,.28,-.48]} color="#fff0d7" intensity={giftHot&&showLabels?.20:.10} distance={.65} decay={2}/>
      </group>
      {has("round-wooden-coffee-table.glb") && (
        <>
          <BunnyMug position={[1.24, 0.44, 1.56]} />
          {!reduced && <Steam position={[1.24, 0.52, 1.56]} />}
          <CandleLantern position={[1.34, 0.436, 1.29]} reduced={reduced} />
        </>
      )}
      <group position={[-0.95, 0.0, 2.05]} rotation={[0, 0.6, 0]}>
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
        <Fitted url="/haphy-3d/files/vintage-wooden-bookshelf.glb" {...PLACED.bookshelf} onShelfReady={setJournalPosition} />
      )}
      {has("vintage-wooden-bookshelf.glb") && journalPosition && (
        <group name="haphy-about-journal"
          onClick={event=>{if(!showLabels)return;event.stopPropagation();onFrame();}}
          onPointerOver={event=>{if(!showLabels)return;event.stopPropagation();setFrameHot(true);document.body.style.cursor="pointer";}}
          onPointerOut={()=>{setFrameHot(false);document.body.style.cursor="auto";}}>
          <AboutScrapbook position={journalPosition} hot={frameHot&&showLabels} reduced={reduced} />
        </group>
      )}
      {has("red-brick-fireplace.glb") && (
        <Fitted url="/haphy-3d/files/red-brick-fireplace.glb" {...PLACED.fireplace} />
      )}
      {has("red-brick-fireplace.glb") && <><Fire reduced={reduced} /><group position={PLACED.fireplace.position} rotation={PLACED.fireplace.rotation}><WickFlame position={[-0.60, 1.30, 0.04]} reduced={reduced} /><WickFlame position={[0.48, 1.23, 0.04]} reduced={reduced} /></group></>}
      {has("cream-fabric-armchair.glb") && (
        <Fitted url="/haphy-3d/files/cream-fabric-armchair.glb" {...PLACED.chair} />
      )}
      {has("decorated-christmas-tree.glb") && (
        <Fitted url="/haphy-3d/files/decorated-christmas-tree.glb" {...PLACED.tree} reduced={reduced} />
      )}
      {/* Keep baked tree ornaments; unanchored procedural bulbs can float outside the branches. */}
      <pointLight position={[-1.03, 0.95, -0.86]} color="#ffc58a" intensity={0.7} distance={2.0} decay={2} />
      {has("round-wooden-coffee-table.glb") && (
        <Fitted url="/haphy-3d/files/round-wooden-coffee-table.glb" {...PLACED.table} />
      )}
      {has("vintage-blue-gold-hardcover-book.glb") && (
        <Fitted
          url="/haphy-3d/files/vintage-blue-gold-hardcover-book.glb"
          {...PLACED.book}
          reduced={reduced}
          emphasize={emphasizeBook}
          onHover={setWorkHot}
          onClick={(event) => {
            if(!showLabels)return;
            event.stopPropagation();
            onBook();
          }}
        />
      )}
      {has("wooden-window-and-curtains.glb") && (
        <Fitted url="/haphy-3d/files/wooden-window-and-curtains.glb" {...PLACED.window} />
      )}
      {has("wooden-window-and-curtains.glb") && <WindowNight />}
      {has("wooden-window-and-curtains.glb") && <Snow count={reduced ? 42 : mobile ? 70 : 120} reduced={reduced} />}
      {has("haphy-multiview-v2.glb") && (
        <HaphyActor
          url="/haphy-3d/files/haphy-multiview-v2.glb?v=d176f0d"
          target={allowHaphyMove?haphyTarget:null}
          reduced={reduced}
        />
      )}
      <ContactShadows position={[0, 0.008, 0.15]} opacity={0.43} scale={8} blur={3.0} far={3.2} color="#1c120e" />
      {showLabels && journalPosition && (
        <Html position={[journalPosition[0],journalPosition[1]+.29,journalPosition[2]+.04]} center zIndexRange={[20,0]}>
          <div className="haphy-hotspot-wrap" onPointerEnter={()=>setFrameHot(true)} onPointerLeave={()=>setFrameHot(false)}>
            {frameHot&&<span className="haphy-object-tooltip" role="tooltip">About Me</span>}
            <button className="haphy-hotspot" aria-label="Open About Me" onClick={onFrame}/>
          </div>
        </Html>
      )}
      {showLabels && has("vintage-blue-gold-hardcover-book.glb") && (
        <Html position={[.99,.61,1.40]} center zIndexRange={[20,0]}>
          <div className="haphy-hotspot-wrap" onPointerEnter={()=>setWorkHot(true)} onPointerLeave={()=>setWorkHot(false)}>
            {workHot&&<span className="haphy-object-tooltip" role="tooltip">My Work</span>}
            <button className="haphy-hotspot" aria-label="Open My Work in a new tab" onClick={onBook}/>
          </div>
        </Html>
      )}
      {showLabels && (
        <Html position={[-.77,.37,-.35]} center zIndexRange={[20,0]}>
          <div className="haphy-hotspot-wrap" onPointerEnter={()=>setGiftHot(true)} onPointerLeave={()=>setGiftHot(false)}>
            {giftHot&&<span className="haphy-object-tooltip" role="tooltip">Haphy Living ↗</span>}
            <button className="haphy-hotspot" aria-label="Open Haphy Living shop in a new tab" onClick={openShop}/>
          </div>
        </Html>
      )}
      <EffectComposer multisampling={mobile ? 0 : 4} enableNormalPass={false}>
        {mobile ? <SMAA /> : null}
        {mobile ? null : (
          <N8AO halfRes quality="medium" aoRadius={0.22} intensity={0.72} distanceFalloff={0.8} color="#2a1c16" />
        )}
        <Bloom intensity={0.42} luminanceThreshold={0.95} luminanceSmoothing={0.28} mipmapBlur />
        {mobile || reduced ? null : <DepthOfField focusDistance={0.145} focalLength={0.025} bokehScale={0.75} />}
        <HueSaturation hue={0.0} saturation={0.015} />
        <BrightnessContrast brightness={0.005} contrast={0.055} />
        <Vignette eskil={false} offset={0.22} darkness={0.24} />
      </EffectComposer>
    </>
  );
}
