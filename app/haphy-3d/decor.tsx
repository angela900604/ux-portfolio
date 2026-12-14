"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  BackSide,
  CanvasTexture,
  CircleGeometry,
  DoubleSide,
  LinearFilter,
  Mesh,
  InstancedMesh,
  Object3D,
  Color,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import { ABOUT_BOOK, PLACED, RUG, WINDOW_VIEW } from "./layout-marks";

function woodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d"); if (!ctx) return null;
  let seed = 117;
  const rand = () => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
  ctx.fillStyle="#57361f";ctx.fillRect(0,0,1024,1024);
  for(let row=0;row<10;row++){
    const y=row*102.4, offset=(row%3)*170;
    for(let col=-1;col<4;col++){
      const x=col*512+offset, shade=rand()*22;
      const grad=ctx.createLinearGradient(x,y,x+512,y+100);
      grad.addColorStop(0,`rgb(${148+shade},${92+shade*.6},${49+shade*.4})`);
      grad.addColorStop(.45,`rgb(${172+shade},${116+shade*.6},${70+shade*.4})`);
      grad.addColorStop(1,`rgb(${139+shade},${83+shade*.6},${43+shade*.4})`);
      ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,510,99);ctx.clip();
      ctx.fillStyle=grad;ctx.fillRect(x,y,512,102);
      for(let i=0;i<160;i++){
        const gy=y+rand()*100, sx=x+rand()*460, len=40+rand()*400;
        ctx.strokeStyle=rand()>.25?`rgba(64,34,15,${.025+rand()*.16})`:`rgba(249,198,130,${.03+rand()*.13})`;
        ctx.lineWidth=.35+rand()*1.3;ctx.beginPath();ctx.moveTo(sx,gy);
        ctx.bezierCurveTo(sx+len*.3,gy+(rand()-.5)*10,sx+len*.7,gy+(rand()-.5)*10,sx+len,gy+(rand()-.5)*4);ctx.stroke();
      }
      if(rand()>.45){const kx=x+90+rand()*320,ky=y+30+rand()*40;
        for(let k=1;k<8;k++){ctx.strokeStyle=`rgba(72,34,12,${.14-k*.012})`;ctx.beginPath();ctx.ellipse(kx,ky,k*9,k*1.7,.04,0,Math.PI*2);ctx.stroke();}}
      ctx.restore();
      ctx.strokeStyle="#f3cc8222";ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.lineTo(x+510,y+2);ctx.stroke();
    }
  }
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(2,2);texture.anisotropy=8;return texture;
}

function woodNormalMap() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  const heightAt = (x: number, y: number) => {
    const plank = (y / size) * 8;
    const groove = Math.abs(Math.sin(plank * Math.PI)) * 0.22;
    const grain = Math.sin(x * 0.22 + y * 0.04) * 0.05 + Math.sin(x * 0.07) * 0.03;
    return groove + grain;
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = (heightAt(x - 1, y) - heightAt(x + 1, y)) * 3.2;
      const ny = (heightAt(x, y - 1) - heightAt(x, y + 1)) * 3.2;
      const nz = 1;
      const length = Math.hypot(nx, ny, nz);
      const index = (y * size + x) * 4;
      image.data[index] = (nx / length) * 127 + 128;
      image.data[index + 1] = (ny / length) * 127 + 128;
      image.data[index + 2] = (nz / length) * 127 + 128;
      image.data[index + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = NoColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  return texture;
}

function panelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#8d5a38";
  ctx.fillRect(0, 0, 512, 1024);
  for (let board = 0; board < 6; board += 1) {
    const x = board * 86;
    const tone = 112 + (board % 2) * 16;
    ctx.fillStyle = `rgb(${tone + 36}, ${tone - 6}, ${tone - 36})`;
    ctx.fillRect(x + 3, 0, 80, 1024);
    ctx.strokeStyle = "rgba(40, 20, 10, 0.4)";
    ctx.strokeRect(x + 6, 40, 74, 420);
    ctx.strokeRect(x + 6, 500, 74, 460);
    for (let i = 0; i < 22; i += 1) {
      ctx.strokeStyle = `rgba(70, 36, 16, ${0.12 + (i % 5) * 0.04})`;
      ctx.beginPath();
      const gx = x + 12 + (i % 3) * 8;
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + 2, 1024);
      ctx.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2.4, 1);
  return texture;
}

function fiberTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#f1e6d6";
  ctx.fillRect(0, 0, 512, 512);
  let seed = 1729;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 24000; i += 1) {
    const x = random() * 512, y = random() * 512;
    const angle = random() * Math.PI * 2;
    const length = 1 + random() * 4;
    const shade = 180 + Math.floor(random() * 75);
    ctx.strokeStyle = `rgba(${shade}, ${shade - 5}, ${shade - 13}, ${0.12 + random() * 0.30})`;
    ctx.lineWidth = 0.5 + random() * 1.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length, x + Math.cos(angle + 0.8) * length * 0.7, y + Math.sin(angle + 0.8) * length * 0.7);
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

export function fiberNormal() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  const heightAt = (x: number, y: number) => {
    const nx = ((x % size) + size) % size;
    const ny = ((y % size) + size) % size;
    const hash = (a: number, b: number) => { const v = Math.imul(a + 17, 73856093) ^ Math.imul(b + 41, 19349663); return ((v ^ (v >>> 13)) >>> 0) / 4294967296; };
    return hash(nx, ny) * 0.55 + hash(Math.floor(nx / 3), Math.floor(ny / 3)) * 0.45;
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = (heightAt(x - 1, y) - heightAt(x + 1, y)) * 2.4;
      const ny = (heightAt(x, y - 1) - heightAt(x, y + 1)) * 2.4;
      const length = Math.hypot(nx, ny, 1);
      const index = (y * size + x) * 4;
      image.data[index] = (nx / length) * 127 + 128;
      image.data[index + 1] = (ny / length) * 127 + 128;
      image.data[index + 2] = (1 / length) * 127 + 128;
      image.data[index + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = NoColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(6, 6);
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

// Near-camera props establish the reference's layered, cinematic room framing.
export function CinematicForeground() {
  const wood = useMemo(() => woodTexture(), []);
  return <group position={[-1.20, 0, 2.45]} rotation={[0, 0.27, 0]}>
    <mesh position={[0,0.39,0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.36,0.36,0.055,40]} />
      <meshStandardMaterial map={wood} color="#a97849" roughness={0.42} />
    </mesh>
    {[-0.2,0.2].map(x=><mesh key={x} position={[x,0.18,0]}><cylinderGeometry args={[0.035,0.045,0.36,12]} /><meshStandardMaterial color="#694429" roughness={0.58}/></mesh>)}
    {[0,1].map(i=><group key={i} position={[0.09,0.44+i*0.047,0.02]} rotation={[0,i*0.24,0]}>
      <mesh><boxGeometry args={[0.28,0.038,0.21]}/><meshStandardMaterial color="#d8c3a3" roughness={0.85}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[0,side*0.022,0]}><boxGeometry args={[0.30,0.008,0.23]}/><meshStandardMaterial color={i===0?"#704331":"#394d56"} roughness={0.68}/></mesh>)}
    </group>)}
    <group position={[-0.23,0.43,0.03]}>
      <mesh position={[0,0.07,0]}><cylinderGeometry args={[0.09,0.065,0.14,20]}/><meshStandardMaterial color="#8a6040" roughness={0.87}/></mesh>
      {Array.from({length:14},(_,i)=>{
        const a=i*2.39996; const r=0.09+(i%4)*0.025;
        return <mesh key={i} position={[Math.cos(a)*r,0.18+(i%5)*0.058,Math.sin(a)*r]} rotation={[0.45*Math.sin(a),a,0.7*Math.cos(a)]} scale={[0.075,0.115,0.012]}>
          <sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={i%2?"#496537":"#304923"} roughness={0.85}/>
        </mesh>;
      })}
    </group>
  </group>;
}

export function RoomShell() {
  const wood = useMemo(() => woodTexture(), []);
  const woodNormal = useMemo(() => woodNormalMap(), []);
  const panels = useMemo(() => panelTexture(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 8, 1, 1]} />
        <meshStandardMaterial
          map={wood}
          normalMap={woodNormal}
          normalScale={[0.36, 0.36]}
          color="#edc8a0"
          roughness={0.46}
          metalness={0.01}
          envMapIntensity={0.48}
        />
      </mesh>
      <mesh position={[-2.45, 1.25, -0.15]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.6, 2.6]} />
        <meshStandardMaterial map={panels} color="#c9a06a" roughness={0.78} envMapIntensity={0.28} />
      </mesh>
      <mesh position={[0.1, 1.3, -2.15]} receiveShadow>
        <planeGeometry args={[5.2, 2.7]} />
        <meshStandardMaterial map={panels} color="#d2aa74" roughness={0.76} envMapIntensity={0.3} />
      </mesh>
      <mesh position={[2.55, 1.25, -0.2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.2, 2.6]} />
        <meshStandardMaterial map={panels} color="#c49862" roughness={0.78} envMapIntensity={0.28} />
      </mesh>
      <mesh position={[0.1, 0.08, -2.12]}>
        <boxGeometry args={[5.15, 0.12, 0.06]} />
        <meshStandardMaterial color="#6b4128" roughness={0.7} />
      </mesh>
    </group>
  );
}

function RugPile({ mobile }: { mobile: boolean }) {
  const count = mobile ? 8500 : 32000;
  const tufts = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = tufts.current;
    if (!mesh) return;
    const dummy = new Object3D();
    const color = new Color();
    const dark = new Color("#dfcdb2");
    let seed = 9137;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const angle = i * golden + random() * 0.10;
      const radius = RUG.radius * 0.984 * Math.sqrt((i + 0.5) / count);
      const length = 0.015 + random() * 0.017;
      const width = 0.0035 + random() * 0.004;
      const yaw = random() * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radius, 0.030 + random() * 0.009, Math.sin(angle) * radius);
      dummy.rotation.set(0.54 + random() * 0.65, yaw, 0, "YXZ");
      dummy.scale.set(width, length, width);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set("#f6e7d3").lerp(dark, random() * 0.55);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count]);
  return (
    <instancedMesh key={count} ref={tufts} args={[undefined, undefined, count]} position={[RUG.x, 0, RUG.z]} receiveShadow raycast={() => {}}>
      <capsuleGeometry args={[0.5, 0.55, 2, 4]} />
      <meshPhysicalMaterial color="#fffaf0" roughness={0.98} sheen={0.8} sheenColor="#f4e5d3" sheenRoughness={0.9} />
    </instancedMesh>
  );
}

export function CreamRug({ mobile = false }: { mobile?: boolean }) {
  const geometry = useMemo(() => {
    const geo = new CircleGeometry(RUG.radius, 80);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const radius = Math.hypot(x, y) / RUG.radius;
      const angle = Math.atan2(y, x);
      const edge = radius > 0.9 ? (radius - 0.9) / 0.1 : 0;
      const wobble = edge * (0.012 * Math.sin(angle * 5) + 0.006 * Math.sin(angle * 11 + 0.7));
      const scale = 1 - wobble;
      pos.setX(i, x * scale);
      pos.setY(i, y * scale);
      pos.setZ(i, 0.004 * (1 - edge));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  const fiber = useMemo(() => fiberTexture(), []);
  const pile = useMemo(() => fiberNormal(), []);
  return (
    <group>
      <mesh position={[RUG.x, 0.01, RUG.z]} receiveShadow>
        <cylinderGeometry args={[RUG.radius * 0.96, RUG.radius * 0.93, 0.016, 72]} />
        <meshStandardMaterial color="#e4d5c2" roughness={1} />
      </mesh>
      <mesh
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[RUG.x, 0.02, RUG.z]}
        receiveShadow
      >
        <meshStandardMaterial
          map={fiber ?? undefined}
          normalMap={pile ?? undefined}
          normalScale={[0.24, 0.24]}
          color="#fff5e8"
          roughness={1}
          metalness={0}
        />
      </mesh>
      <RugPile mobile={mobile} />
    </group>
  );
}

function Gift({
  position,
  size,
  color,
  ribbon,
  rotation = 0,
  hot = false,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  ribbon: string;
  rotation?: number;
  hot?: boolean;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.78} emissive={color} emissiveIntensity={hot?.42:.24} />
      </mesh>
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[w * 0.12, h + 0.01, d + 0.01]} />
        <meshStandardMaterial color={ribbon} roughness={0.45} />
      </mesh>
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[w + 0.01, h + 0.012, d * 0.12]} />
        <meshStandardMaterial color={ribbon} roughness={0.45} />
      </mesh>
      <mesh position={[-0.04, h + 0.028, 0]} rotation={[0.95, 0.1, 0.55]} castShadow>
        <torusGeometry args={[0.035, 0.007, 8, 24, Math.PI * 2]} />
        <meshStandardMaterial color={ribbon} roughness={0.62} metalness={0.02} />
      </mesh>
      <mesh position={[0.04, h + 0.028, 0]} rotation={[0.95, -0.15, -0.5]} castShadow>
        <torusGeometry args={[0.035, 0.007, 8, 24, Math.PI * 2]} />
        <meshStandardMaterial color={ribbon} roughness={0.62} metalness={0.02} />
      </mesh>
      <mesh position={[0, h + 0.03, 0.01]} castShadow>
        <sphereGeometry args={[0.016, 10, 8]} />
        <meshStandardMaterial color={ribbon} roughness={0.55} />
      </mesh>
      <mesh position={[-0.035, h + 0.012, 0.03]} rotation={[0.7, 0.2, 0.9]} castShadow>
        <boxGeometry args={[0.016, 0.07, 0.006]} />
        <meshStandardMaterial color={ribbon} roughness={0.62} />
      </mesh>
      <mesh position={[0.038, h + 0.01, 0.025]} rotation={[0.55, -0.25, -0.75]} castShadow>
        <boxGeometry args={[0.016, 0.062, 0.006]} />
        <meshStandardMaterial color={ribbon} roughness={0.62} />
      </mesh>
    </group>
  );
}

export function GiftCluster({hot=false}:{hot?:boolean}) {
  return (
    <group>
      <Gift hot={hot} position={[-0.91, 0, -0.55]} size={[0.28, 0.22, 0.26]} color="#f0e2c8" ribbon="#8d1f2a" rotation={0.4} />
      <Gift hot={hot} position={[-0.62, 0, -0.48]} size={[0.22, 0.16, 0.2]} color="#6e2a32" ribbon="#d7c39a" rotation={-0.5} />
      <Gift hot={hot} position={[-0.38, 0, -0.75]} size={[0.24, 0.16, 0.2]} color="#2f4a34" ribbon="#c4a574" rotation={0.2} />
    </group>
  );
}

function mugPrint() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#c45c34";
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#f6efe4";
  ctx.beginPath();
  ctx.ellipse(256, 148, 52, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(214, 78, 16, 42, -0.35, 0, Math.PI * 2);
  ctx.ellipse(298, 78, 16, 42, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c45c34";
  ctx.beginPath();
  ctx.ellipse(256, 156, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.offset.x = 0.25;
  return texture;
}

export function BunnyMug({ position }: { position: [number, number, number] }) {
  const print = useMemo(() => mugPrint(), []);
  return (
    <group position={position} rotation={[0, -0.7, 0]}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.046, 0.042, 0.072, 32, 1, true]} />
        <meshStandardMaterial map={print} color="#ffffff" roughness={0.42} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.042, 0]}>
        <cylinderGeometry args={[0.038, 0.034, 0.06, 24, 1, true]} />
        <meshStandardMaterial color="#8a3a22" roughness={0.62} side={BackSide} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.04, 24]} />
        <meshStandardMaterial color="#7a321c" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.036, 24]} />
        <meshStandardMaterial color="#6a341c" roughness={0.22} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.076, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.044, 0.006, 8, 28]} />
        <meshStandardMaterial color="#d47242" roughness={0.38} />
      </mesh>
      <mesh position={[0.058, 0.043, 0]} scale={[1, 1.25, 1]}>
        <torusGeometry args={[0.023, 0.006, 10, 28]} />
        <meshStandardMaterial color="#c45c34" roughness={0.42} />
      </mesh>
    </group>
  );
}

function LanternFlame({ reduced = false }: { reduced?: boolean }) {
  const flame = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!flame.current || reduced) return;
    const flicker = 0.85 + Math.sin(clock.elapsedTime * 14) * 0.12;
    flame.current.scale.set(flicker * 0.7, 1.35 + flicker * 0.35, flicker * 0.7);
  });
  return (
    <mesh ref={flame} position={[0, 0.078, 0]} scale={[0.7, 1.65, 0.7]}>
      <sphereGeometry args={[0.009, 10, 12]} />
      <meshBasicMaterial color="#ffb35a" transparent opacity={0.92} />
    </mesh>
  );
}

export function CandleLantern({ position, reduced = false }: { position: [number, number, number]; reduced?: boolean }) {
  const posts: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  return (
    <group position={position} scale={1.35}>
      <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.056, 0.018, 8]} />
        <meshStandardMaterial color="#8d6238" metalness={0.82} roughness={0.32} />
      </mesh>
      {posts.map(([x, z], index) => (
        <mesh key={index} position={[x * 0.03, 0.09, z * 0.03]} castShadow>
          <boxGeometry args={[0.008, 0.12, 0.008]} />
          <meshStandardMaterial color="#a06e3e" metalness={0.8} roughness={0.34} />
        </mesh>
      ))}
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.052, 0.1, 0.052]} />
        <meshPhysicalMaterial color="#fff6e8" transparent opacity={0.16} roughness={0.04} metalness={0} />
      </mesh>
      <mesh position={[0, 0.158, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.046, 0.028, 8]} />
        <meshStandardMaterial color="#8d6238" metalness={0.82} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow>
        <sphereGeometry args={[0.01, 10, 10]} />
        <meshStandardMaterial color="#a06e3e" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.014, 0.04, 12]} />
        <meshStandardMaterial color="#f3ead6" roughness={0.72} />
      </mesh>
      <LanternFlame reduced={reduced} />
      <pointLight position={[0, 0.09, 0]} color="#ffc48a" intensity={0.28} distance={1.3} decay={2} />
    </group>
  );
}

export function WickFlame({ position, reduced = false }: { position: [number, number, number]; reduced?: boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame(({clock}) => { if(ref.current && !reduced) {
    const t=clock.elapsedTime; ref.current.scale.set(0.7+Math.sin(t*11)*0.08,1.35+Math.sin(t*8)*0.22,0.7);
    ref.current.rotation.z=Math.sin(t*7)*0.10;
  }});
  return <group position={position}>
    <mesh ref={ref} position={[0,0.012,0]} scale={[0.7,1.35,0.7]}>
      <sphereGeometry args={[0.013,8,10]} /><meshBasicMaterial color="#ffd99b" toneMapped={false} />
    </mesh>
    <pointLight color="#ffb66b" intensity={0.19} distance={0.75} decay={2} position={[0,0.03,0.035]} />
  </group>;
}

export function PillarCandle({ position, reduced = false }: { position: [number, number, number]; reduced?: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.03, 0.12, 16]} />
        <meshStandardMaterial color="#f3ead2" roughness={0.7} />
      </mesh>
      <group position={[0, 0.057, 0]}><LanternFlame reduced={reduced} /></group>
      <pointLight position={[0, 0.14, 0]} color="#ffd2a2" intensity={0.42} distance={1.3} decay={2} />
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

export function WindowNight() {
  const forest = useTexture("/haphy-3d/winter-forest.jpg");
  // The view is behind the fitted frame/curtains, in front of the back wall (-2.15).
  return <group position={[WINDOW_VIEW.x, WINDOW_VIEW.y, WINDOW_VIEW.z]}>
    <mesh raycast={()=>{}}><planeGeometry args={[WINDOW_VIEW.w,WINDOW_VIEW.h]} /><meshBasicMaterial map={forest} color="#a9c7df" toneMapped={false} /></mesh>
    <mesh position={[0,0,.045]} raycast={()=>{}}><boxGeometry args={[.016,WINDOW_VIEW.h,.016]} /><meshStandardMaterial color="#694529" roughness={.72}/></mesh>
    <mesh position={[0,0,.045]} raycast={()=>{}}><boxGeometry args={[WINDOW_VIEW.w,.018,.016]} /><meshStandardMaterial color="#694529" roughness={.72}/></mesh>
  </group>;
}
export function FramePortrait() {
  const map = useMemo(() => portraitTexture(), []);
  const [x,y,z] = PLACED.frame.position;
  const yaw = PLACED.frame.rotation[1];
  return <mesh position={[x+Math.sin(yaw)*0.058,y+0.16,z+Math.cos(yaw)*0.058]} rotation={PLACED.frame.rotation}>
    <planeGeometry args={[0.144,0.176]} /><meshBasicMaterial map={map} color="#e6d2b7" toneMapped={false} />
  </mesh>;
}
function scrapbookCover() {
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=640;
  const ctx=canvas.getContext("2d");if(!ctx)return null;
  const bg=ctx.createLinearGradient(0,0,512,640);bg.addColorStop(0,"#9b6655");bg.addColorStop(.55,"#764b40");bg.addColorStop(1,"#57372e");
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,640);
  let seed=17;
  for(let i=0;i<12500;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%512;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed%640;ctx.fillStyle=i%2?"#f4d4b00b":"#27150b10";ctx.fillRect(x,y,2,1);}
  ctx.strokeStyle="#b58b68";ctx.lineWidth=2;ctx.strokeRect(26,25,460,590);
  ctx.fillStyle="#e8d4b6";ctx.fillRect(103,127,306,285);
  ctx.fillStyle="#cbb09b";ctx.fillRect(118,142,276,220);
  ctx.fillStyle="#b19b8b";ctx.beginPath();ctx.ellipse(256,274,74,52,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#eee3d1";ctx.beginPath();ctx.ellipse(256,228,51,43,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#94877e";ctx.beginPath();ctx.ellipse(209,241,20,51,-.23,0,Math.PI*2);ctx.ellipse(303,241,20,51,.23,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#50413a";ctx.beginPath();ctx.arc(241,224,4,0,Math.PI*2);ctx.arc(271,224,4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#b97872";ctx.beginPath();ctx.ellipse(256,242,6,4,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#77604b";ctx.font="italic 21px Georgia";ctx.textAlign="center";ctx.fillText("little moments",256,392);
  ctx.fillStyle="#ead8bb";ctx.font="italic 44px Georgia";ctx.fillText("Angela's",256,476);
  ctx.font="26px Georgia";ctx.fillText("PHOTO JOURNAL",256,518);
  ctx.font="18px Georgia";ctx.fillText("memories & stories",256,558);
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;return texture;
}
export function ShelfDisplay() {
  return <group position={[-1.65,0.85,0.36]} rotation={PLACED.bookshelf.rotation}>
    <mesh castShadow receiveShadow><boxGeometry args={[0.65,0.042,0.27]} /><meshStandardMaterial color="#754a2a" roughness={0.61} /></mesh>
    <mesh position={[0,-0.009,0.139]} castShadow><boxGeometry args={[0.66,0.025,0.016]} /><meshStandardMaterial color="#8c5b32" roughness={0.55} /></mesh>
    {[-0.22,0.22].map(x=><mesh key={x} position={[x,-0.078,-0.06]} castShadow><boxGeometry args={[0.035,0.12,0.13]} /><meshStandardMaterial color="#624022" roughness={0.8} /></mesh>)}
  </group>;
}
export function AboutScrapbook({hot,reduced,position=ABOUT_BOOK.position}:{hot:boolean;reduced:boolean;position?:[number,number,number]}) {
  const cover=useMemo(()=>scrapbookCover(),[]);
  const coverMesh=useRef<Mesh>(null);
  useFrame((_,dt)=>{
    const material=coverMesh.current?.material as import("three").MeshStandardMaterial|undefined;
    if(material){const goal=hot?.48:.27;material.emissiveIntensity=reduced?goal:material.emissiveIntensity+(goal-material.emissiveIntensity)*(1-Math.exp(-Math.min(dt,.1)*10));}
  });
  return <group position={position} rotation={ABOUT_BOOK.rotation} scale={.75}>
    <group position={[0,0,0]}>
      <mesh position={[0,.152,0]} castShadow receiveShadow><boxGeometry args={[.227,.294,.056]}/><meshStandardMaterial color="#e5d1af" roughness={.95}/></mesh>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[.114,.025+i*.022,0]}><boxGeometry args={[.0015,.0012,.055]}/><meshStandardMaterial color="#ad967b" roughness={1}/></mesh>)}
      {[-1,1].map(side=><mesh key={side} position={[0,.155,side*.034]} castShadow><boxGeometry args={[.244,.310,.012]}/><meshStandardMaterial color="#70483b" roughness={.88}/></mesh>)}
      <mesh position={[-.120,.155,0]} castShadow><boxGeometry args={[.023,.310,.080]}/><meshStandardMaterial color="#533329" roughness={.82}/></mesh>
      <mesh ref={coverMesh} position={[0,.155,.0405]}><planeGeometry args={[.242,.308]}/><meshStandardMaterial map={cover??undefined} roughness={.91} emissive="#e2d6c8" emissiveIntensity={.27}/></mesh>
      <mesh position={[.055,.026,-.003]}><boxGeometry args={[.016,.047,.004]}/><meshStandardMaterial color="#9b514b" roughness={.9}/></mesh>
    </group>
    <pointLight position={[0,.21,.16]} color="#fff0d7" intensity={hot?.20:.10} distance={.48} decay={2}/>
  </group>;
}
function steamTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  gradient.addColorStop(0, "rgba(255, 250, 244, 0.45)");
  gradient.addColorStop(1, "rgba(255, 250, 244, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function Steam({ position }: { position: [number, number, number] }) {
  const map = useMemo(() => steamTexture(), []);
  const puffs = useRef<Mesh[]>([]);
  useFrame(({ clock }) => {
    puffs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const cycle = (clock.elapsedTime * 0.35 + index * 0.33) % 1;
      mesh.position.y = 0.02 + cycle * 0.12;
      mesh.position.x = Math.sin(cycle * 6 + index) * 0.008;
      const material = mesh.material as { opacity: number };
      material.opacity = (1 - cycle) * 0.22;
    });
  });
  return (
    <group position={position}>
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          ref={(node) => {
            puffs.current[index] = node as Mesh;
          }}
        >
          <planeGeometry args={[0.03, 0.03]} />
          <meshBasicMaterial map={map} transparent opacity={0.15} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
