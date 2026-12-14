"use client";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Box3, BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { HAPHY_HOME, HAPHY_YAW } from "./layout-marks";

const smooth = (a:number,b:number,x:number) => {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
};

// Preserve the supplied mesh and texture. Idle animation uses tiny, localized
// morph offsets, never a replacement primitive or a whole-character bounce.
export function HaphyActor({url,reduced}:{url:string;reduced:boolean}) {
  const {scene}=useGLTF(url);
  const elapsed=useRef(0);
  const prepared=useMemo(()=>{
    const source=scene.clone(true);
    source.updateMatrixWorld(true);
    const bounds=new Box3().setFromObject(source);
    const size=bounds.getSize(new Vector3());
    const center=bounds.getCenter(new Vector3());
    if(!Number.isFinite(size.y)||size.y<1e-5) throw new Error("Invalid Haphy model bounds");
    const scale=.59/size.y;
    const normalize=new Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z);
    normalize.premultiply(new Matrix4().makeScale(scale,scale,scale));
    const result=new Group();
    const meshes:Mesh[]=[];
    source.traverse(obj=>{
      if(!(obj as Mesh).isMesh)return;
      const original=obj as Mesh;
      const geometry=original.geometry.clone();
      geometry.applyMatrix4(new Matrix4().multiplyMatrices(normalize,original.matrixWorld));
      const pos=geometry.attributes.position;
      const breath=new Float32Array(pos.count*3);
      const ears=new Float32Array(pos.count*3);
      const halfW=Math.max(size.x*scale/2,.01);
      const halfD=Math.max(size.z*scale/2,.01);
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const nx=x/halfW,ny=y/.59,nz=z/halfD;
        const chest=smooth(.22,.36,ny)*(1-smooth(.53,.64,ny))*(1-.65*smooth(.58,.96,Math.abs(nx)));
        // Paws, seat and head stay planted. Breathing stays in the thorax.
        breath[i*3]=x*.008*chest;
        breath[i*3+1]=.0018*chest;
        breath[i*3+2]=.0033*Math.max(.15,Math.abs(nz))*Math.sign(z||1)*chest;
        const side=Math.sign(x||1);
        const ear=smooth(.64,.86,Math.abs(nx))*smooth(.43,.51,ny)*(1-smooth(.79,.91,ny))*smooth(-.05,.30,nz);
        const tip=1-smooth(.5,.90,ny);
        ears[i*3]=side*.008*ear*tip;
        ears[i*3+1]=-.002*ear*tip;
        ears[i*3+2]=.007*ear*tip;
      }
      geometry.morphTargetsRelative=true;
      geometry.morphAttributes.position=[new BufferAttribute(breath,3),new BufferAttribute(ears,3)];
      geometry.computeBoundingBox(); geometry.computeBoundingSphere();
      const materials=(Array.isArray(original.material)?original.material:[original.material]).map(m=>{
        const copy=m.clone();
        if(copy instanceof MeshStandardMaterial){copy.normalScale.set(.45,.45);copy.metalness=0;copy.roughness=.9;}
        return copy;
      });
      const mesh=new Mesh(geometry,Array.isArray(original.material)?materials:materials[0]);
      mesh.name=original.name;mesh.castShadow=true;mesh.receiveShadow=true;
      mesh.updateMorphTargets();result.add(mesh);meshes.push(mesh);
    });
    return {model:result,meshes};
  },[scene]);
  useFrame((_,dt)=>{
    elapsed.current+=Math.min(dt,.05);
    const t=elapsed.current;
    const b=reduced?0:(1-Math.cos(t*2.2))*.5;
    const e=reduced?0:Math.sin(t*1.1)*.24+Math.pow(Math.max(0,Math.sin(t*.67)),20)*.64;
    for(const mesh of prepared.meshes){
      if(mesh.morphTargetInfluences){mesh.morphTargetInfluences[0]=b;mesh.morphTargetInfluences[1]=e;}
    }
  });
  return <group position={[HAPHY_HOME.x,.047,HAPHY_HOME.z]} rotation={[0,HAPHY_YAW,0]}>
    <primitive object={prepared.model}/>
  </group>;
}
