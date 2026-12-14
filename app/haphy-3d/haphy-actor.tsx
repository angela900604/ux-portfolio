"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Box3, BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from "three";
import { HAPHY_HOME, HAPHY_YAW, RUG, OBSTACLES } from "./layout-marks";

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

// Keep the authored geometry intact: independently smoothing UV-split vertices opens visible seams.
function polishMaterial(material:MeshStandardMaterial,halfW:number,halfD:number){
  material.normalScale.set(.24,.24);
  material.metalness=0;material.roughness=.9;
  material.onBeforeCompile=shader=>{
    shader.uniforms.haphyHalfW={value:halfW};
    shader.uniforms.haphyHalfD={value:halfD};
    shader.vertexShader="attribute float haphyRump;\nvarying float vHaphyRump;\nvarying vec3 vHaphyLocal;\n"+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvHaphyLocal=position;\nvHaphyRump=haphyRump;");
    shader.fragmentShader="varying float vHaphyRump;\nvarying vec3 vHaphyLocal;\nuniform float haphyHalfW;\nuniform float haphyHalfD;\n"+shader.fragmentShader;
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
      vec3 lifted=mix(raw,sqrt(max(raw,vec3(0.))),.19);
      lifted*=mix(vec3(1.0,.985,.97),vec3(.91,1.025,1.19),grey);
      diffuseColor.rgb=mix(lifted,raw,eye*.98);\n      vec3 rumpGrey=vec3(.329,.266,.250)*(.93+.16*(lum-.35));\n      diffuseColor.rgb=mix(diffuseColor.rgb,rumpGrey,vHaphyRump);
    `);
    shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor=mix(max(roughnessFactor,.68),.19,eye);
    `);
    shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*(.12*(1.-eye));
    `);
  };
  material.customProgramCacheKey=()=>"haphy-rump-v9";
}

// Closed, continuous hind limb. A broad folded thigh tapers into the
// low, forward-facing hock and paw, with the heel embedded in the rump.
// No cropped front-foot triangles, exposed upper edges, or disconnected toes.
function hindLimb(side:number){
  const g=new SphereGeometry(1,64,48);
  const p=g.getAttribute("position"),uv=g.getAttribute("uv");
  for(let i=0;i<p.count;i++){
    const sx=p.getX(i),sy=p.getY(i),sz=p.getZ(i);
    const t=(sy+1)*.5;
    const ring=Math.sqrt(Math.max(0,1-sy*sy));
    const top=.066+.137*bell(t,.34,.32);
    const width=.049+.020*bell(t,.34,.31);
    const floor=.003+.026*(1-smooth(0,.19,t));
    const radius=top*.5;
    // A single closed loft: round at the hip, flatter on the underside,
    // narrower toward the toes and subtly turned inward from the front.
    const x=sx*width+side*(.010*bell(t,.34,.34)-.015*smooth(.60,1,t));
    let y=floor+ring*radius-sz*radius;
    y+=.0015*Math.sin(sx*19+sy*8)*Math.sin(sz*17)*ring;
    const z=-.106+.238*t;
    p.setXYZ(i,x,y,z);
    uv.setXY(i,.563629+(uv.getX(i)-.5)*.020,.130864+(uv.getY(i)-.5)*.020);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();g.computeBoundingSphere();
  return g;
}

type Spot={x:number;z:number};
type Hop={from:Spot;to:Spot;t:number;duration:number;distance:number};
const BASE_Y=.047;
const LIMIT=RUG.radius-.27;
function safe(p:Spot){
  return Math.hypot(p.x-RUG.x,p.z-RUG.z)<=LIMIT+.001 &&
    OBSTACLES.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>=o.r+.16);
}
function destination(p:Spot):Spot{
  const dx=p.x-RUG.x,dz=p.z-RUG.z,d=Math.hypot(dx,dz);
  const bounded=d>LIMIT?{x:RUG.x+dx*LIMIT/d,z:RUG.z+dz*LIMIT/d}:p;
  if(safe(bounded))return bounded;
  // Find the nearest reachable place inside the rug, away from furniture.
  let best={...HAPHY_HOME},cost=Infinity;
  for(let r=0;r<=LIMIT;r+=.045)for(let a=0;a<Math.PI*2;a+=.18){
    const q={x:RUG.x+r*Math.cos(a),z:RUG.z+r*Math.sin(a)};
    const score=Math.hypot(q.x-p.x,q.z-p.z);
    if(score<cost&&safe(q)){best=q;cost=score;}
  }
  return best;
}
function segmentSafe(a:Spot,b:Spot){
  for(let i=1;i<=5;i++){const t=i/5;if(!safe({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;}
  return true;
}
function nextHop(from:Spot,to:Spot):Spot|null{
  const dx=to.x-from.x,dz=to.z-from.z,dist=Math.hypot(dx,dz);
  if(dist<.025)return null;
  const heading=Math.atan2(dx,dz),step=Math.min(.24,dist);
  for(const angle of [0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4]){
    const p={x:from.x+Math.sin(heading+angle)*step,z:from.z+Math.cos(heading+angle)*step};
    if(segmentSafe(from,p)&&Math.hypot(to.x-p.x,to.z-p.z)<dist-.005)return p;
  }
  return null;
}
export function HaphyActor({url,reduced,target}:{url:string;reduced:boolean;target:Spot|null}){
  const {scene}=useGLTF(url);
  const elapsed=useRef(0);
  const actor=useRef<Group>(null);
  const body=useRef<Group>(null);
  const pos=useRef<Spot>({...HAPHY_HOME});
  const yaw=useRef(HAPHY_YAW);
  const hop=useRef<Hop|null>(null);
  const lastTarget=useRef<Spot|null>(null);
  const goal=useRef<Spot|null>(null);
  const prepared=useMemo(()=>{
    const source=scene.clone(true);source.updateMatrixWorld(true);
    const bounds=new Box3().setFromObject(source),size=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3());
    if(!Number.isFinite(size.y)||size.y<1e-5)throw new Error("Invalid Haphy bounds");
    const scale=H/size.y,halfW=Math.max(size.x*scale/2,.01),halfD=Math.max(size.z*scale/2,.01);
    const normalize=new Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z);
    normalize.premultiply(new Matrix4().makeScale(scale,scale,scale));
    const result=new Group(),meshes:Mesh[]=[],hindFeet:Group[]=[],tails:Group[]=[];
    source.traverse(obj=>{
      if(!(obj as Mesh).isMesh)return;
      const original=obj as Mesh,geometry=original.geometry.clone();
      geometry.applyMatrix4(new Matrix4().multiplyMatrices(normalize,original.matrixWorld));
      const p=geometry.getAttribute("position");
      // The rear limbs are reconstructed as closed lofts below.
      // Compact the long white tail into a short round tuft. The continuous
      // spatial mask preserves coincident UV vertices and the body connection.
      const rump=new Float32Array(p.count);
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const low=1-smooth(.145,.235,y);
        const compression=(1-smooth(-.294,-.133,z))*low;
        // Monotonic depth compression: no abrupt contour clamp or folded
        // triangles. Retain the rounded side haunch and floor contact.
        const tuck=(1-smooth(-.065,.060,z))*(1-smooth(.055,.190,y));
        p.setXYZ(i,x*(1-.17*tuck),y+.020*tuck,z+.088*compression+.025*tuck);
        rump[i]=(1-smooth(-.045,.070,z))*(1-smooth(.145,.255,y));
      }
      geometry.setAttribute("haphyRump",new BufferAttribute(rump,1));
      p.needsUpdate=true;
      const offsets=Array.from({length:9},()=>new Float32Array(p.count*3));
      const [breath,leftEar,rightEar,lookUp,lookSide,sniff,crouchPose,reachPose,tuckPose]=offsets;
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
        // Continuous position-based masks keep UV duplicates together during each hop.
        const frontLeg=(1-smooth(.19,.36,ny))*smooth(.27,.68,nz)*(1-smooth(.43,.69,Math.abs(nx)));
        const rearLeg=(1-smooth(.18,.39,ny))*(1-smooth(-.23,.35,nz))*smooth(.18,.45,Math.abs(nx));
        const torso=smooth(.12,.34,ny)*(1-smooth(.62,.86,ny));
        crouchPose[j]=x*.045*torso;crouchPose[j+1]=-.028*torso;crouchPose[j+2]=-.009*torso;
        reachPose[j+1]=.022*frontLeg;reachPose[j+2]=.072*frontLeg-.036*rearLeg;
        tuckPose[j+1]=.057*rearLeg+.012*frontLeg;tuckPose[j+2]=.058*rearLeg-.019*frontLeg;
      }
      geometry.morphTargetsRelative=true;
      geometry.morphAttributes.position=offsets.map(v=>new BufferAttribute(v,3));
      geometry.computeBoundingBox();geometry.computeBoundingSphere();
      const materials=(Array.isArray(original.material)?original.material:[original.material]).map(m=>{
        const copy=m.clone();if(copy instanceof MeshStandardMaterial)polishMaterial(copy,halfW,halfD);return copy;
      });
      const mesh=new Mesh(geometry,Array.isArray(original.material)?materials:materials[0]);
      mesh.name=original.name;mesh.castShadow=true;mesh.receiveShadow=false;
      mesh.updateMorphTargets();result.add(mesh);meshes.push(mesh);
      for(let k=0;k<2;k++){
        const s=k===0?-1:1;
        const g=hindLimb(s);
        const mat=materials[0].clone();
        if(mat instanceof MeshStandardMaterial){
          mat.color.set("#eeeef5");mat.emissive.set("#85818b");mat.emissiveIntensity=.12;mat.normalScale.set(.30,.30);mat.roughness=.94;mat.metalness=0;mat.side=0;
        }
        const foot=new Mesh(g,mat);foot.castShadow=true;foot.receiveShadow=false;
        const ankle=new Group();ankle.name=s<0?"Hind leg L":"Hind leg R";ankle.position.set(s*.177,0,-.060);ankle.rotation.y=-s*.085;
        ankle.add(foot);result.add(ankle);hindFeet.push(ankle);
      }
      // A separate compact cottontail with the original white-fur material.
      const tuftGeometry=new SphereGeometry(.064,48,32);
      const tp=tuftGeometry.getAttribute("position"),tu=tuftGeometry.getAttribute("uv");
      for(let i=0;i<tp.count;i++){
        const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i);
        const f=1+.035*Math.sin(x*310+y*190)*Math.cos(z*270-y*160)+.025*Math.sin(x*620-z*420);
        tp.setXYZ(i,x*f,y*f*.96,z*f*.88);
        tu.setXY(i,.603253+(tu.getX(i)-.5)*.020,.133546+(tu.getY(i)-.5)*.020);
      }
      tuftGeometry.computeVertexNormals();
      const tm=materials[0].clone();
      if(tm instanceof MeshStandardMaterial){tm.color.set("#f9f9ff");tm.emissive.set("#eae5e0");tm.emissiveIntensity=.10;tm.normalScale.set(.27,.27);tm.roughness=.91;tm.metalness=0;}
      const tuft=new Mesh(tuftGeometry,tm);tuft.castShadow=true;tuft.receiveShadow=false;
      const tail=new Group();tail.position.set(0,.122,-.211);tail.add(tuft);result.add(tail);tails.push(tail);
    });
    return {model:result,meshes,hindFeet,tails};
  },[scene]);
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
    if(target!==lastTarget.current){
      lastTarget.current=target;goal.current=target?destination(target):null;
    }
    if(reduced&&goal.current){pos.current=goal.current;goal.current=null;hop.current=null;}
    const delta=Math.min(dt,.05);
    let stride=hop.current;
    let crouch=0,reach=0,tuck=0,lift=0,pitch=0;
    if(!reduced){
      if(!stride&&goal.current){
        const next=nextHop(pos.current,goal.current);
        if(!next)goal.current=null;
        else{
          const desired=Math.atan2(next.x-pos.current.x,next.z-pos.current.z);
          const diff=Math.atan2(Math.sin(desired-yaw.current),Math.cos(desired-yaw.current));
          yaw.current+=diff*(1-Math.exp(-delta*11));
          if(Math.abs(diff)<.12){
            const distance=Math.hypot(next.x-pos.current.x,next.z-pos.current.z);
            stride={from:{...pos.current},to:next,t:0,duration:.36+.22*Math.min(1,distance/.24),distance};
            hop.current=stride;
          }
        }
      }
      if(stride){
        stride.t=Math.min(1,stride.t+delta/stride.duration);
        const p=stride.t,travel=smooth(.15,.89,p),flight=Math.max(0,Math.min(1,(p-.15)/.74));
        const arc=4*flight*(1-flight);
        pos.current={x:stride.from.x+(stride.to.x-stride.from.x)*travel,z:stride.from.z+(stride.to.z-stride.from.z)*travel};
        lift=(.022+.046*Math.min(1,stride.distance/.24))*arc;
        crouch=bump(p,0,.26)+.65*bump(p,.80,.20);
        reach=bump(p,.15,.65);tuck=bump(p,.37,.56);
        pitch=-.10*bump(p,.12,.48)+.075*bump(p,.63,.37);
        if(p>=1){pos.current=stride.to;hop.current=null;}
      }
    }
    if(actor.current){actor.current.position.set(pos.current.x,BASE_Y+lift,pos.current.z);actor.current.rotation.y=yaw.current;}
    if(body.current)body.current.rotation.x=pitch;
    // Rear ankles extend behind at takeoff, tuck forward in flight, and
    // return to the floor at landing. The white toes never disappear in the body.
    for(let i=0;i<prepared.hindFeet.length;i++){
      const ankle=prepared.hindFeet[i],s=i===0?-1:1;
      const push=stride?bump(stride.t,.03,.43):0;
      ankle.position.set(s*(.177+.006*crouch),.014*tuck+.008*push,-.060-.024*push+.025*tuck);
      ankle.rotation.set(-.14*push+.18*tuck,-s*.085,0);
    }
    for(const tail of prepared.tails){tail.position.y=.122+.008*tuck-.004*crouch;tail.rotation.x=.14*reach-.10*tuck;}
    const moving=Boolean(stride||goal.current);
    const weights=[moving?0:b,moving?.32*reach:left,moving?.32*reach:right,moving?0:up,moving?0:side,moving?0:nose,crouch,reach,tuck];
    for(const mesh of prepared.meshes){const m=mesh.morphTargetInfluences;if(m)for(let i=0;i<weights.length;i++)m[i]=reduced?0:weights[i];}
  });
  return <group ref={actor} position={[HAPHY_HOME.x,BASE_Y,HAPHY_HOME.z]} rotation={[0,HAPHY_YAW,0]}>
    <group ref={body}><primitive object={prepared.model}/></group>
  </group>;
}
