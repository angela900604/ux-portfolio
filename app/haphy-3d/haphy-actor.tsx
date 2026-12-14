"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Box3, BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { HAPHY_HOME, HAPHY_YAW } from "./layout-marks";

const H=.59;
const smooth=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const bell=(x:number,c:number,r:number)=>Math.exp(-Math.pow((x-c)/r,2));
const bump=(t:number,start:number,duration:number)=>{
  const p=(t-start)/duration;
  return p<=0||p>=1?0:Math.pow(Math.sin(Math.PI*p),2);
};
const eyeRegion=(x:number,y:number,z:number)=>{
  const cx=x<-.052?-.319:.213;
  return bell(x,cx,.108)*bell(y,.791,.068)*smooth(.39,.63,z);
};

// Soften only the high-frequency faceting. Limit each relaxation to 0.8 mm
// in room units so the generated sculpt, UVs and silhouettes stay intact.
function soften(geometry:Mesh["geometry"],halfW:number,halfD:number){
  const p=geometry.getAttribute("position");
  const index=geometry.getIndex();
  if(!index)return;
  const n=p.count, sums=new Float32Array(n*3), counts=new Uint32Array(n);
  for(let pass=0;pass<2;pass++){
    sums.fill(0);counts.fill(0);
    function add(a:number,b:number){
      sums[a*3]+=p.getX(b);sums[a*3+1]+=p.getY(b);sums[a*3+2]+=p.getZ(b);counts[a]++;
    }
    for(let i=0;i<index.count;i+=3){
      const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
      add(a,b);add(a,c);add(b,a);add(b,c);add(c,a);add(c,b);
    }
    for(let i=0;i<n;i++){
      if(!counts[i])continue;
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const mask=1-.92*eyeRegion(x/halfW,y/H,z/halfD);
      const f=.50*mask, lim=.0008;
      const offset=(v:number)=>Math.max(-lim,Math.min(lim,v*f));
      p.setXYZ(i,x+offset(sums[i*3]/counts[i]-x),y+offset(sums[i*3+1]/counts[i]-y),z+offset(sums[i*3+2]/counts[i]-z));
    }
  }
  p.needsUpdate=true;
}

function polishMaterial(material:MeshStandardMaterial,halfW:number,halfD:number){
  material.normalScale.set(.12,.12);
  material.metalness=0;material.roughness=.9;
  material.onBeforeCompile=shader=>{
    shader.uniforms.haphyHalfW={value:halfW};
    shader.uniforms.haphyHalfD={value:halfD};
    shader.vertexShader="varying vec3 vHaphyLocal;\n"+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvHaphyLocal=position;");
    shader.fragmentShader="varying vec3 vHaphyLocal;\nuniform float haphyHalfW;\nuniform float haphyHalfD;\n"+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      vec3 hp=vec3(vHaphyLocal.x/haphyHalfW,vHaphyLocal.y/0.59,vHaphyLocal.z/haphyHalfD);
      float ec=hp.x<-.052?-.319:.213;
      vec2 ed=vec2((hp.x-ec)/.105,(hp.y-.791)/.065);
      float eg=exp(-dot(ed,ed))*smoothstep(.39,.63,hp.z);
      vec3 raw=diffuseColor.rgb;
      float lum=dot(raw,vec3(.2126,.7152,.0722));
      float eye=eg*(1.-smoothstep(.06,.24,lum));
      float warm=smoothstep(.045,.20,raw.r-raw.b);
      float grey=(1.-smoothstep(.36,.76,lum))*(1.-warm*.72);
      vec3 lifted=mix(raw,sqrt(max(raw,vec3(0.))),.37);
      lifted*=mix(vec3(1.0,.985,.97),vec3(.91,1.025,1.19),grey);
      diffuseColor.rgb=mix(lifted,raw,eye*.98);
    `);
    shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor=mix(max(roughnessFactor,.68),.19,eye);
    `);
    shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*(.26*(1.-eye));
    `);
  };
  material.customProgramCacheKey=()=>"haphy-soft-fur-v3";
}

export function HaphyActor({url,reduced}:{url:string;reduced:boolean}){
  const {scene}=useGLTF(url);
  const elapsed=useRef(0);
  const prepared=useMemo(()=>{
    const source=scene.clone(true);source.updateMatrixWorld(true);
    const bounds=new Box3().setFromObject(source),size=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3());
    if(!Number.isFinite(size.y)||size.y<1e-5)throw new Error("Invalid Haphy bounds");
    const scale=H/size.y,halfW=Math.max(size.x*scale/2,.01),halfD=Math.max(size.z*scale/2,.01);
    const normalize=new Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z);
    normalize.premultiply(new Matrix4().makeScale(scale,scale,scale));
    const result=new Group(),meshes:Mesh[]=[];
    source.traverse(obj=>{
      if(!(obj as Mesh).isMesh)return;
      const original=obj as Mesh,geometry=original.geometry.clone();
      geometry.applyMatrix4(new Matrix4().multiplyMatrices(normalize,original.matrixWorld));
      soften(geometry,halfW,halfD);
      const p=geometry.getAttribute("position");
      // Small proportional edits anchored to measured facial landmarks.
      for(let i=0;i<p.count;i++){
        let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const nx=x/halfW,ny=y/H,nz=z/halfD;
        const front=smooth(.23,.65,nz);
        const cheek=bell(Math.abs(nx+.05),.24,.24)*bell(ny,.662,.089)*front;
        x+=(nx+.05)*.013*cheek;z+=.006*cheek;
        const cx=nx<-.052?-.319:.213;
        const eye=eyeRegion(nx,ny,nz);
        x+=(nx-cx)*halfW*.22*eye;
        y+=(ny-.791)*H*.17*eye;
        z+=.0022*eye;
        // Compact the visible front shins without moving the toes off the carpet.
        const shin=bell(ny,.20,.13)*smooth(.40,.77,nz)*(1-smooth(.43,.63,Math.abs(nx)));
        y-=.009*shin;
        p.setXYZ(i,x,y,z);
      }
      p.needsUpdate=true;
      // The GLB carries UV-seam-aware authored normals. Recomputing indexed normals
      // across split UV vertices produces dark cracks in the fur, so retain them.
      const offsets=Array.from({length:6},()=>new Float32Array(p.count*3));
      const [breath,leftEar,rightEar,lookUp,lookSide,sniff]=offsets;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=x/halfW,ny=y/H,nz=z/halfD;
        const j=i*3;
        const chest=smooth(.17,.33,ny)*(1-smooth(.53,.65,ny))*(1-.5*smooth(.65,.96,Math.abs(nx)));
        breath[j]=x*.027*chest;breath[j+1]=.0040*chest;breath[j+2]=.0065*Math.max(.25,Math.abs(nz))*Math.sign(z||1)*chest;
        const side=Math.sign(x||1),ear=smooth(.49,.78,Math.abs(nx))*smooth(.42,.52,ny)*(1-smooth(.80,.94,ny))*smooth(-.12,.28,nz);
        const tip=1-smooth(.49,.91,ny);
        const e=side<0?leftEar:rightEar;
        e[j]=side*.016*ear*tip;e[j+1]=.008*ear*tip;e[j+2]=.012*ear*tip;
        // Head and ears follow the same smooth neck pivot for a curious sniff.
        const head=smooth(.51,.69,ny),dy=y-H*.59,dz=z-.025;
        const a=.085;
        lookUp[j+1]=(dy*(Math.cos(a)-1)+dz*Math.sin(a))*head;
        lookUp[j+2]=(dz*(Math.cos(a)-1)-dy*Math.sin(a))*head;
        const b=.10;
        lookSide[j]=(x*(Math.cos(b)-1)+dz*Math.sin(b))*head;
        lookSide[j+2]=(dz*(Math.cos(b)-1)-x*Math.sin(b))*head;
        const nose=bell(nx,-.054,.17)*bell(ny,.735,.059)*smooth(.73,.94,nz);
        sniff[j]=.0007*nose;sniff[j+1]=.0032*nose;sniff[j+2]=.0015*nose;
      }
      geometry.morphTargetsRelative=true;
      geometry.morphAttributes.position=offsets.map(v=>new BufferAttribute(v,3));
      geometry.computeBoundingBox();geometry.computeBoundingSphere();
      const materials=(Array.isArray(original.material)?original.material:[original.material]).map(m=>{
        const copy=m.clone();if(copy instanceof MeshStandardMaterial)polishMaterial(copy,halfW,halfD);return copy;
      });
      const mesh=new Mesh(geometry,Array.isArray(original.material)?materials:materials[0]);
      mesh.name=original.name;mesh.castShadow=true;mesh.receiveShadow=true;
      mesh.updateMorphTargets();result.add(mesh);meshes.push(mesh);
    });
    return {model:result,meshes};
  },[scene]);
  useEffect(()=>()=>{for(const mesh of prepared.meshes){mesh.geometry.dispose();for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])m.dispose();}},[prepared]);
  useFrame((_,dt)=>{
    elapsed.current+=Math.min(dt,.10);
    const t=elapsed.current;
    const cycle=t%53;
    // Quiet, non-synchronous idle behaviors; no whole-body bobbing.
    const b=(.5-.5*Math.cos(t*2.9+.14*Math.sin(t*.61)))*(.85+.15*Math.sin(t*.31));
    const left=.09*Math.sin(t*1.35)+bump(cycle,4.3,.68)*.9+bump(cycle,31,.8)*.7;
    const right=.08*Math.sin(t*1.12+.9)+bump(cycle,17.1,.84)*.9+bump(cycle,44,.67)*.8;
    const up=.86*bump(cycle,8.5,3.7)+.7*bump(cycle,36.1,3.0);
    const side=.85*bump(cycle,23.0,4.8)-.78*bump(cycle,47.0,4.7);
    const sniffing=.23+.77*(bump(cycle,8.4,4.4)+bump(cycle,36,3.8));
    const nose=(.5+.5*Math.sin(t*15.5+.7*Math.sin(t*2.3)))*sniffing;
    const weights=[b,left,right,up,side,nose];
    for(const mesh of prepared.meshes){const m=mesh.morphTargetInfluences;if(m)for(let i=0;i<weights.length;i++)m[i]=reduced?0:weights[i];}
  });
  return <group position={[HAPHY_HOME.x,.047,HAPHY_HOME.z]} rotation={[0,HAPHY_YAW,0]}>
    <primitive object={prepared.model}/>
  </group>;
}
