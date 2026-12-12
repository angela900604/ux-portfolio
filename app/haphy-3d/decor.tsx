"use client";

import { useMemo } from "react";
import { CanvasTexture, CircleGeometry, RepeatWrapping, SRGBColorSpace } from "three";
import { RUG } from "./layout-marks";

function woodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#8a5a32";
  ctx.fillRect(0, 0, 1024, 1024);
  for (let plank = 0; plank < 8; plank += 1) {
    const y = plank * 128;
    ctx.fillStyle = plank % 2 === 0 ? "#9a6438" : "#7c4e2c";
    ctx.fillRect(0, y, 1024, 124);
    ctx.strokeStyle = "rgba(40, 22, 10, 0.45)";
    ctx.strokeRect(0, y, 1024, 124);
    for (let i = 0; i < 18; i += 1) {
      ctx.strokeStyle = `rgba(60, 32, 14, ${0.15 + Math.random() * 0.25})`;
      ctx.beginPath();
      const gy = y + 8 + Math.random() * 100;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(240, gy + 6, 640, gy - 8, 1024, gy + 2);
      ctx.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2.2, 2.2);
  return texture;
}

function fiberTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#f4ecdf";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i += 1) {
    const shade = 210 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgba(${shade}, ${shade - 12}, ${shade - 28}, 0.45)`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 1, 2 + Math.random() * 6);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function portraitTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#f6e2c4");
  sky.addColorStop(1, "#e7c8a4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#d9d3cc";
  ctx.beginPath();
  ctx.ellipse(256, 300, 150, 120, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8d8680";
  ctx.beginPath();
  ctx.ellipse(190, 210, 36, 90, -0.4, 0, Math.PI * 2);
  ctx.ellipse(322, 210, 36, 90, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7f1ea";
  ctx.beginPath();
  ctx.ellipse(256, 250, 78, 70, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c9b2a4";
  ctx.beginPath();
  ctx.ellipse(256, 292, 28, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5c534c";
  ctx.beginPath();
  ctx.arc(228, 248, 5, 0, Math.PI * 2);
  ctx.arc(284, 248, 5, 0, Math.PI * 2);
  ctx.fill();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function RoomShell() {
  const wood = useMemo(() => woodTexture(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial map={wood} color="#c48955" roughness={0.72} metalness={0.02} />
      </mesh>
      <mesh position={[-2.7, 1.35, 0]} receiveShadow>
        <planeGeometry args={[6.2, 2.8]} />
        <meshStandardMaterial color="#6a4632" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.45, -2.35]} receiveShadow>
        <planeGeometry args={[5.6, 3]} />
        <meshStandardMaterial color="#7a5340" roughness={0.88} />
      </mesh>
      <mesh position={[2.55, 1.35, -0.2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.4, 2.8]} />
        <meshStandardMaterial color="#5e3d2d" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function CreamRug() {
  const geometry = useMemo(() => {
    const geo = new CircleGeometry(RUG.radius, 72);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const radius = Math.hypot(x, y) / RUG.radius;
      const edge = Math.max(0, radius - 0.78);
      const fluff = edge * (0.04 + Math.sin(i * 12.7) * 0.03 + Math.cos(i * 4.1) * 0.02);
      pos.setZ(i, fluff);
      if (radius > 0.9) {
        pos.setX(i, x * (1 + Math.sin(i * 3.7) * 0.035));
        pos.setY(i, y * (1 + Math.cos(i * 2.9) * 0.035));
      }
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  const fiber = useMemo(() => fiberTexture(), []);
  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[RUG.x, 0.025, RUG.z]}
      receiveShadow
    >
      <meshStandardMaterial map={fiber} color="#f3eadc" roughness={0.94} metalness={0} />
    </mesh>
  );
}

function Gift({
  position,
  size,
  color,
  ribbon,
  rotation = 0,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  ribbon: string;
  rotation?: number;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[w * 0.12, h + 0.01, d + 0.01]} />
        <meshStandardMaterial color={ribbon} roughness={0.45} />
      </mesh>
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[w + 0.01, h * 0.12, d + 0.01]} />
        <meshStandardMaterial color={ribbon} roughness={0.45} />
      </mesh>
      <mesh position={[0, h + 0.04, 0]} rotation={[0.4, 0.2, 0.6]} castShadow>
        <boxGeometry args={[0.16, 0.05, 0.09]} />
        <meshStandardMaterial color={ribbon} roughness={0.4} />
      </mesh>
      <mesh position={[0.02, h + 0.05, 0.01]} rotation={[-0.3, -0.4, -0.7]} castShadow>
        <boxGeometry args={[0.16, 0.05, 0.09]} />
        <meshStandardMaterial color={ribbon} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function GiftCluster() {
  return (
    <group>
      <Gift position={[-1.15, 0, -0.72]} size={[0.34, 0.28, 0.32]} color="#f0e2c8" ribbon="#8d1f2a" rotation={0.4} />
      <Gift position={[-0.78, 0, -0.58]} size={[0.28, 0.22, 0.26]} color="#6e2a32" ribbon="#d7c39a" rotation={-0.5} />
      <Gift position={[-1.02, 0, -0.95]} size={[0.3, 0.2, 0.24]} color="#2f4a34" ribbon="#c4a574" rotation={0.2} />
      <Gift position={[-0.62, 0, -0.88]} size={[0.22, 0.16, 0.2]} color="#efe6d6" ribbon="#7a2430" rotation={1} />
    </group>
  );
}

export function BunnyMug({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.07, 24]} />
        <meshStandardMaterial color="#c4552a" roughness={0.55} />
      </mesh>
      <mesh position={[0.055, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.028, 0.008, 10, 18, Math.PI]} />
        <meshStandardMaterial color="#c4552a" roughness={0.55} />
      </mesh>
      <mesh position={[-0.012, 0.02, 0.041]}>
        <sphereGeometry args={[0.01, 12, 12]} />
        <meshStandardMaterial color="#f4efe8" />
      </mesh>
      <mesh position={[0.012, 0.02, 0.041]}>
        <sphereGeometry args={[0.01, 12, 12]} />
        <meshStandardMaterial color="#f4efe8" />
      </mesh>
    </group>
  );
}

export function CandleLantern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.02, 8]} />
        <meshStandardMaterial color="#3c342c" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[0.07, 0.12, 0.07]} />
        <meshStandardMaterial color="#d7a15a" metalness={0.7} roughness={0.35} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[0.075, 0.125, 0.075]} />
        <meshStandardMaterial color="#6b5428" metalness={0.8} roughness={0.3} wireframe />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.018, 10, 10]} />
        <meshBasicMaterial color="#ffb15a" />
      </mesh>
      <pointLight position={[0, 0.12, 0]} color="#ffb15a" intensity={0.35} distance={1.4} decay={2} />
    </group>
  );
}

export function PillarCandle({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.03, 0.12, 16]} />
        <meshStandardMaterial color="#f3ead2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshBasicMaterial color="#ffcc77" />
      </mesh>
      <pointLight position={[0, 0.14, 0]} color="#ffcc88" intensity={0.18} distance={0.8} decay={2} />
    </group>
  );
}

export function SnowGlobe({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.07, 0.04, 20]} />
        <meshStandardMaterial color="#6a4a2e" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <sphereGeometry args={[0.07, 24, 24]} />
        <meshPhysicalMaterial color="#e7f2f8" transparent opacity={0.35} roughness={0.05} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <coneGeometry args={[0.025, 0.05, 8]} />
        <meshStandardMaterial color="#2f6a45" />
      </mesh>
    </group>
  );
}

export function FramePortrait() {
  const map = useMemo(() => portraitTexture(), []);
  return (
    <mesh position={[-1.72, 1.12, -0.02]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[0.16, 0.18]} />
      <meshStandardMaterial map={map} roughness={0.6} />
    </mesh>
  );
}

export function Steam({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.04 + i * 0.035, 0]}>
          <sphereGeometry args={[0.008 + i * 0.002, 8, 8]} />
          <meshBasicMaterial color="#fff6ea" transparent opacity={0.28 - i * 0.05} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
