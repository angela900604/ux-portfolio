"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  BackSide,
  CanvasTexture,
  CircleGeometry,
  CatmullRomCurve3,
  TubeGeometry,
  Vector3,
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

function rugPattern(){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=1024;
  const c=canvas.getContext("2d");if(!c)return null;
  c.translate(512,512);c.fillStyle="#f5e3c8";c.fillRect(-512,-512,1024,1024);
  // Two fine wine-red embroidered rings with a generous ivory pile border.
  c.lineCap="round";
  for(const [r,w] of [[465,9],[446,7]]){
    c.strokeStyle="#903a2b";c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
    c.strokeStyle="#b05a42";c.lineWidth=1.4;c.beginPath();c.arc(0,0,r-1.5,0,Math.PI*2);c.stroke();
  }
  let seed=87;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const needle=(x:number,y:number,angle:number,len:number,w:number)=>{
    c.save();c.translate(x,y);c.rotate(angle);
    c.fillStyle=rand()>.5?"#53633c":"#738150";c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(len*.40,-w,len,0);c.quadraticCurveTo(len*.40,w*.75,0,0);c.fill();
    c.strokeStyle="#90966b";c.lineWidth=.85;c.beginPath();c.moveTo(1,0);c.lineTo(len*.86,0);c.stroke();c.restore();
  };
  const sprig=(sign:number)=>{
    c.strokeStyle="#596641";c.lineWidth=3.5;c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(sign*54,-5,sign*109,14);c.stroke();
    for(let j=0;j<7;j++){
      const x=sign*(14+j*13),y=1+Math.pow(j/6,2)*12;
      const len=28-j*1.9+rand()*3;
      needle(x,y,sign>0?-.74:Math.PI+.74,len,4.8);
      needle(x,y+1,sign>0?.83:Math.PI-.83,len*.87,4.3);
      if(j%2===0)needle(x+sign*4,y,sign>0?-.37:Math.PI+.37,len*.72,3);
    }
  };
  for(let k=0;k<8;k++){
    if(k===4){
      // Small inward-facing evergreen sprays beside the bow, like the reference.
      for(const sign of [-1,1]){c.save();c.rotate(Math.PI);c.translate(sign*106,-397);sprig(sign);c.restore();}
      continue;
    }
    c.save();c.rotate(k*Math.PI/4);c.translate(0,-404);
    sprig(-1);sprig(1);
    for(const [x,y,r] of [[-12,-5,9],[10,-10,9],[1,10,8.5],[15,7,6.2]]){
      const g=c.createRadialGradient(x-2,y-3,0,x,y,r);g.addColorStop(0,"#b55c43");g.addColorStop(.65,"#9c3d2d");g.addColorStop(1,"#783025");
      c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.88,.2,0,Math.PI*2);c.fill();
    }c.restore();
  }
  // Front-facing bow, stitched into the pile with shaded folds and fishtail ends.
  c.save();c.translate(0,395);c.scale(1.04,1.06);
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    const loop=c.createLinearGradient(0,-30,0,25);loop.addColorStop(0,"#a44836");loop.addColorStop(.36,"#8e3327");loop.addColorStop(.55,"#6c241d");loop.addColorStop(1,"#a34531");
    c.fillStyle=loop;c.strokeStyle="#77281f";c.lineWidth=2.4;c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(32,-35,91,-35,93,-12);c.bezierCurveTo(98,4,92,23,76,22);c.bezierCurveTo(46,22,20,10,0,6);c.closePath();c.fill();c.stroke();
    c.fillStyle="#963c2b";c.beginPath();c.moveTo(5,5);c.bezierCurveTo(27,20,49,39,70,60);c.lineTo(45,53);c.lineTo(30,66);c.bezierCurveTo(22,39,7,22,0,9);c.closePath();c.fill();c.stroke();
    c.strokeStyle="#bb6650";c.lineWidth=1.7;
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(9,2+i*2);c.bezierCurveTo(32,-13+i*6,64,-18+i*8,83,-12+i*9);c.stroke();}
    c.beginPath();c.moveTo(13,14);c.quadraticCurveTo(28,29,48,50);c.stroke();c.restore();
  }
  c.fillStyle="#a44733";c.strokeStyle="#70271f";c.lineWidth=2;c.beginPath();c.ellipse(0,3,13,16,.08,0,Math.PI*2);c.fill();c.stroke();
  c.strokeStyle="#c0775a";c.lineWidth=1.3;c.beginPath();c.moveTo(-4,-10);c.quadraticCurveTo(-7,2,-3,13);c.stroke();c.restore();
  return canvas;
}

function fiberTexture(pattern:HTMLCanvasElement|null,swatch:CanvasImageSource) {
  if(!pattern)return null;
  const canvas=document.createElement("canvas");canvas.width=canvas.height=1024;
  const ctx=canvas.getContext("2d");if(!ctx)return null;
  ctx.drawImage(pattern,0,0);
  // Neutralized real-pile detail, tiled with mirror transforms to avoid seams.
  ctx.save();ctx.globalCompositeOperation="soft-light";ctx.globalAlpha=.82;
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    ctx.save();ctx.translate((x+.5)*64,(y+.5)*64);ctx.scale(x%2?-1:1,y%2?-1:1);ctx.drawImage(swatch,-32,-32,64,64);ctx.restore();
  }ctx.restore();
  let seed=1729;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<85000;i++){
    const x=random()*1024,y=random()*1024,angle=random()*Math.PI*2,len=1+random()*5;
    ctx.strokeStyle=random()>.48?"rgba(255,249,232,.23)":"rgba(83,52,29,.095)";
    ctx.lineWidth=.5+random()*1.1;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+Math.cos(angle)*len,y+Math.sin(angle)*len,x+Math.cos(angle+.85)*len*.72,y+Math.sin(angle+.85)*len*.72);ctx.stroke();
  }
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.anisotropy=8;return texture;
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

function RugPile({ mobile, pattern }: { mobile: boolean; pattern: HTMLCanvasElement|null }) {
  const count = mobile ? 11500 : 38000;
  // Rounded yarn loops instead of straight capsule-like bristles. Shared low-poly geometry.
  const loop=useMemo(()=>new TubeGeometry(new CatmullRomCurve3([new Vector3(-.48,0,0),new Vector3(-.50,.52,.07),new Vector3(-.12,.96,.03),new Vector3(.36,.73,-.09),new Vector3(.49,.12,-.14)]),6,.17,4,false),[]);
  const tufts = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = tufts.current;
    if (!mesh) return;
    const dummy = new Object3D();
    const color = new Color();
    const pigment=pattern?.getContext("2d")?.getImageData(0,0,1024,1024).data;
    let seed = 9137;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const angle = i * golden + random() * 0.10;
      // Give the outer rim more density and irregular fluffy overhang.
      const fringe=i>=count*.90;
      const radius=RUG.radius*(fringe?.954+random()*.047:.972*Math.sqrt((i+.5)/(count*.90)));
      const length=.017+random()*.012+(fringe?.005:0);
      const width=.009+random()*.005;
      const yaw=random()*Math.PI*2;
      const px=Math.max(0,Math.min(1023,Math.floor(512+Math.cos(angle)*radius/RUG.radius*512)));
      const py=Math.max(0,Math.min(1023,Math.floor(512+Math.sin(angle)*radius/RUG.radius*512)));
      const offset=(py*1024+px)*4;
      if(pigment)color.setRGB(pigment[offset]/255,pigment[offset+1]/255,pigment[offset+2]/255,SRGBColorSpace);
      else color.set("#f4e4c9");
      const red=color.r>color.g*2.0&&color.g<.36;
      const green=color.g>color.r*1.12&&color.g>color.b*1.3;
      const bow=red&&Math.abs(px-512)<108&&py>870;
      const embroidery=red||green;
      color.multiplyScalar(.91+random()*.19);
      dummy.position.set(Math.cos(angle)*radius,.023+random()*.006+(bow?.008:embroidery?.003:0),Math.sin(angle)*radius);
      dummy.rotation.set(.18+random()*.58,yaw,(random()-.5)*.4,"YXZ");
      dummy.scale.set(width, length*(bow?1.12:embroidery?.87:1), width);
      dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      mesh.setColorAt(i,color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count,pattern]);
  return (
    <instancedMesh key={count} ref={tufts} args={[undefined, undefined, count]} position={[RUG.x, 0, RUG.z]} receiveShadow raycast={() => {}}>
      <primitive object={loop} attach="geometry" />
      <meshPhysicalMaterial color="#fffaf3" roughness={0.98} sheen={0.55} sheenColor="#ddc9a8" sheenRoughness={0.95} />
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
  const pattern=useMemo(()=>rugPattern(),[]);
  const swatch=useTexture("/haphy-3d/rug-pile-reference.jpg");
  const fiber = useMemo(() => fiberTexture(pattern,swatch.image as CanvasImageSource), [pattern,swatch]);
  const pile = useMemo(() => fiberNormal(), []);
  return (
    <group>
      <mesh position={[RUG.x, 0.01, RUG.z]} receiveShadow>
        <cylinderGeometry args={[RUG.radius * 0.986, RUG.radius * 0.958, 0.022, 96]} />
        <meshStandardMaterial color="#e8d4b7" roughness={1} />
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
          normalScale={[0.18, 0.18]}
          color="#fff9ef"
          roughness={1}
          metalness={0}
        />
      </mesh>
      <RugPile mobile={mobile} pattern={pattern} />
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
        <meshStandardMaterial color={color} roughness={0.78} emissive={color} emissiveIntensity={hot?.24:.11} />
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

function LanternFlame({ reduced=false }: { reduced?:boolean }){
  const flame=useRef<Mesh>(null);
  useFrame(({clock})=>{if(!flame.current||reduced)return;const t=clock.elapsedTime;flame.current.scale.set(.82+Math.sin(t*11)*.055,1.13+Math.sin(t*7)*.09,.82);flame.current.rotation.z=Math.sin(t*6)*.08;});
  return <group position={[0,.086,0]}>
    <mesh position={[0,.004,0]}><cylinderGeometry args={[.0009,.0012,.008,8]}/><meshStandardMaterial color="#3f2b1b" roughness={1}/></mesh>
    <mesh ref={flame} position={[0,.014,0]} scale={[.82,1.13,.82]}><sphereGeometry args={[.0075,16,16]}/><meshBasicMaterial color="#ffc46c"/></mesh>
    <mesh position={[0,.010,0]} scale={[.65,1,.65]}><sphereGeometry args={[.004,12,12]}/><meshBasicMaterial color="#fff1c4"/></mesh>
  </group>;
}

export function CandleLantern({position,reduced=false}:{position:[number,number,number];reduced?:boolean}){
  const brass="#735238",trim="#957149";
  return <group position={position} scale={1.35}>
    <mesh position={[0,.006,0]} castShadow receiveShadow><boxGeometry args={[.108,.012,.108]}/><meshStandardMaterial color={brass} metalness={.67} roughness={.44}/></mesh>
    <mesh position={[0,.015,0]} castShadow><boxGeometry args={[.099,.006,.099]}/><meshStandardMaterial color={trim} metalness={.66} roughness={.44}/></mesh>
    {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*.045,.086,z*.045]} castShadow><boxGeometry args={[.005,.14,.005]}/><meshStandardMaterial color={brass} metalness={.72} roughness={.43}/></mesh>))}
    {[0,1,2,3].map(i=><group key={i} rotation={[0,i*Math.PI/2,0]}>
      <mesh position={[0,.086,.045]}><planeGeometry args={[.087,.132]}/><meshPhysicalMaterial color="#fff5e7" transparent opacity={.075} roughness={.12} metalness={0} depthWrite={false} side={DoubleSide}/></mesh>
      {[.020,.151].map(y=><mesh key={y} position={[0,y,.045]} castShadow><boxGeometry args={[.095,.006,.005]}/><meshStandardMaterial color={trim} metalness={.7} roughness={.42}/></mesh>)}
    </group>)}
    <mesh position={[0,.157,0]} castShadow><boxGeometry args={[.111,.009,.111]}/><meshStandardMaterial color={brass} metalness={.7} roughness={.44}/></mesh>
    <mesh position={[0,.176,0]} rotation={[0,Math.PI/4,0]} castShadow><cylinderGeometry args={[.023,.078,.033,4]}/><meshStandardMaterial color={brass} metalness={.7} roughness={.43}/></mesh>
    <mesh position={[0,.195,0]} castShadow><cylinderGeometry args={[.016,.019,.009,24]}/><meshStandardMaterial color={trim} metalness={.65} roughness={.42}/></mesh>
    <mesh position={[0,.214,0]} castShadow><torusGeometry args={[.016,.0025,8,28]}/><meshStandardMaterial color={brass} metalness={.72} roughness={.42}/></mesh>
    <mesh position={[0,.052,0]} castShadow><cylinderGeometry args={[.017,.018,.065,32]}/><meshStandardMaterial color="#f0dfbf" roughness={.86}/></mesh>
    <mesh position={[0,.0845,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.0155,32]}/><meshStandardMaterial color="#e8d4ad" roughness={.94}/></mesh>
    <LanternFlame reduced={reduced}/>
    <pointLight position={[0,.104,0]} color="#ffc48a" intensity={.085} distance={.63} decay={2}/>
  </group>;
}

export function WickFlame({ position, reduced = false }: { position: [number, number, number]; reduced?: boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame(({clock}) => { if(ref.current && !reduced) {
    const t=clock.elapsedTime; ref.current.scale.set(0.55+Math.sin(t*11)*0.045,1.45+Math.sin(t*8)*0.14,0.55);
    ref.current.rotation.z=Math.sin(t*7)*0.10;
  }});
  return <group position={position}>
    <mesh position={[0,.004,0]}><cylinderGeometry args={[.0015,.0018,.009,6]}/><meshStandardMaterial color="#372015" roughness={.9}/></mesh>
    <mesh ref={ref} position={[0,0.027,0]} scale={[0.55,1.45,0.55]}>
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
function scrapbookCover(photo:CanvasImageSource) {
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=640;
  const ctx=canvas.getContext("2d");if(!ctx)return null;
  const bg=ctx.createLinearGradient(0,0,512,640);bg.addColorStop(0,"#9b6655");bg.addColorStop(.55,"#764b40");bg.addColorStop(1,"#57372e");
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,640);
  let seed=17;
  for(let i=0;i<12500;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%512;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed%640;ctx.fillStyle=i%2?"#f4d4b00b":"#27150b10";ctx.fillRect(x,y,2,1);}
  ctx.strokeStyle="#b58b68";ctx.lineWidth=2;ctx.strokeRect(26,25,460,590);
  // Full portrait supplied by Angela; no white placeholder or luminous image.
  ctx.fillStyle="#493026";ctx.fillRect(98,45,316,402);
  ctx.drawImage(photo,106,51,300,400);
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
  const photo=useTexture("/about/profile-v2.png");
  const cover=useMemo(()=>scrapbookCover(photo.image as CanvasImageSource),[photo]);
  const coverMesh=useRef<Mesh>(null);
  useFrame((_,dt)=>{
    const material=coverMesh.current?.material as import("three").MeshStandardMaterial|undefined;
    if(material){const goal=hot?.14:.055;material.emissiveIntensity=reduced?goal:material.emissiveIntensity+(goal-material.emissiveIntensity)*(1-Math.exp(-Math.min(dt,.1)*10));}
  });
  return <group position={position} rotation={ABOUT_BOOK.rotation} scale={.75}>
    <group position={[0,0,0]}>
      <mesh position={[0,.152,0]} castShadow receiveShadow><boxGeometry args={[.227,.294,.056]}/><meshStandardMaterial color="#e5d1af" roughness={.95}/></mesh>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[.114,.025+i*.022,0]}><boxGeometry args={[.0015,.0012,.055]}/><meshStandardMaterial color="#ad967b" roughness={1}/></mesh>)}
      {[-1,1].map(side=><mesh key={side} position={[0,.155,side*.034]} castShadow><boxGeometry args={[.244,.310,.012]}/><meshStandardMaterial color="#70483b" roughness={.88}/></mesh>)}
      <mesh position={[-.120,.155,0]} castShadow><boxGeometry args={[.023,.310,.080]}/><meshStandardMaterial color="#533329" roughness={.82}/></mesh>
      <mesh ref={coverMesh} position={[0,.155,.0405]}><planeGeometry args={[.242,.308]}/><meshStandardMaterial map={cover??undefined} roughness={.91} emissive="#ffffff" emissiveMap={cover??undefined} emissiveIntensity={.055}/></mesh>
      <mesh position={[.055,.026,-.003]}><boxGeometry args={[.016,.047,.004]}/><meshStandardMaterial color="#9b514b" roughness={.9}/></mesh>
    </group>
    <pointLight position={[0,.21,.16]} color="#fff0d7" intensity={hot?.075:.025} distance={.48} decay={2}/>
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
