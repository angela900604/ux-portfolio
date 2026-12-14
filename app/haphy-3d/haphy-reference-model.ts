import {
  BufferGeometry, Color, Float32BufferAttribute, Group, Mesh,
  MeshStandardMaterial, SphereGeometry, Vector3, CatmullRomCurve3, TubeGeometry,
  DoubleSide,
} from "three";

// Reference-driven, fully three-dimensional lop. +Z is forward; Y is up.
// Articulated groups share the existing actor's pose names.
type Paint = (p: Vector3, n: Vector3) => Color;
type Deform = (p: Vector3, n: Vector3) => void;
const grey = new Color("#a9a9b9");
const ivory = new Color("#fff5e8");
const peach = new Color("#bd907d");
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v-a)/(b-a)));
  return t*t*(3-2*t);
};
const paintGrey: Paint = () => grey.clone();
const paintIvory: Paint = () => ivory.clone();
const headPaint: Paint = (p) => {
  // Wide ivory forehead tapers towards the bridge, then opens into both cheeks.
  const lower = 1-smooth(1.23,1.43,p.y);
  const stripe = .125+.045*smooth(1.36,1.63,p.y)+.22*lower;
  const blaze = (1-smooth(stripe-.025,stripe+.055,Math.abs(p.x)))*smooth(-.1,.26,p.z);
  const muzzle = (1-smooth(1.24,1.38,p.y))*smooth(.21,.46,p.z)*(1-smooth(.31,.44,Math.abs(p.x)));
  return grey.clone().lerp(ivory,Math.max(blaze,muzzle));
};
const bodyPaint: Paint = (p) => {
  const bib = (1-smooth(0.16,0.29,Math.abs(p.x)))*smooth(0.13,0.35,p.z)*smooth(0.27,0.51,p.y);
  return grey.clone().lerp(ivory,bib);
};
const forePaint: Paint = (p) => grey.clone().lerp(ivory,1-smooth(.35,.60,p.y));

export function buildHaphy() {
  const root = new Group();
  let seed = 271828;
  const rnd = () => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
  const skin = new MeshStandardMaterial({ vertexColors:true, roughness:0.93, metalness:0 });
  const fibers = new MeshStandardMaterial({ vertexColors:true, roughness:1, side:DoubleSide });
  const dark = new MeshStandardMaterial({ color:"#211816", roughness:0.22 });
  const iris = new MeshStandardMaterial({ color:"#60402b", roughness:0.28 });
  const nose = new MeshStandardMaterial({ color:"#d89586", roughness:0.62 });
  const mouth = new MeshStandardMaterial({ color:"#795049", roughness:0.96 });
  const shine = new MeshStandardMaterial({ color:"#fff4e4", emissive:"#d6c2a5", emissiveIntensity:0.22, roughness:0.3 });
  const whisker = new MeshStandardMaterial({ color:"#e4d4bd", roughness:0.85 });
  function joint(name:string,pivot:Vector3,parent:Group=root,parentOrigin=new Vector3()) {
    const g = new Group(); g.name=name; g.userData.haphyJoint=true;
    g.position.copy(pivot).sub(parentOrigin); parent.add(g);
    return g;
  }
  const V = (x:number,y:number,z:number) => new Vector3(x,y,z);
  const headPivot=V(0,1.00,0.02), chestPivot=V(0,0.62,0.02);
  const chest=joint("Chest",chestPivot);
  const head=joint("Head",headPivot,chest,chestPivot);
  function solid(parent:Group,pivot:Vector3,name:string,center:Vector3,radii:Vector3,mat:MeshStandardMaterial,rz=0,ry=0) {
    const g=new SphereGeometry(1,40,28); g.scale(radii.x,radii.y,radii.z);
    const m=new Mesh(g,mat);m.name=name;m.position.copy(center).sub(pivot);
    m.rotation.z=rz;m.rotation.y=ry;m.castShadow=true;parent.add(m);return m;
  }
  function furShape(parent:Group,pivot:Vector3,name:string,center:Vector3,radii:Vector3,paint:Paint,count:number,length:number,rz=0,deform?:Deform,skip?:(p:Vector3)=>boolean) {
    const geo=new SphereGeometry(1,64,48);
    const pos=geo.attributes.position;
    const colors:number[]=[];
    const cs=Math.cos(rz),sn=Math.sin(rz);
    function surface(n:Vector3) {
      const x=n.x*radii.x,y=n.y*radii.y;
      const p=V(center.x+x*cs-y*sn,center.y+x*sn+y*cs,center.z+n.z*radii.z);
      deform?.(p,n);
      return p;
    }
    function normal(n:Vector3) {
      const tangent=V(0,1,0).cross(n);
      if(tangent.lengthSq()<0.00001) tangent.set(1,0,0);
      tangent.normalize();
      const bitangent=n.clone().cross(tangent).normalize();
      const p=surface(n);
      const du=surface(n.clone().addScaledVector(tangent,0.001).normalize()).sub(p);
      const dv=surface(n.clone().addScaledVector(bitangent,0.001).normalize()).sub(p);
      return du.cross(dv).normalize();
    }
    for(let i=0;i<pos.count;i++){
      const n=V(pos.getX(i),pos.getY(i),pos.getZ(i)).normalize();
      const p=surface(n); const c=paint(p,normal(n));
      colors.push(c.r,c.g,c.b);p.sub(pivot);pos.setXYZ(i,p.x,p.y,p.z);
    }
    geo.setAttribute("color",new Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    geo.computeBoundingBox();geo.computeBoundingSphere();
    const base=new Mesh(geo,skin);base.name=name;base.castShadow=true;base.receiveShadow=true;parent.add(base);
    const verts:number[]=[],cols:number[]=[],normals:number[]=[],idx:number[]=[];
    for(let i=0;i<count;i++){
      const y=rnd()*2-1,theta=rnd()*Math.PI*2,r=Math.sqrt(1-y*y);
      const n=V(r*Math.cos(theta),y,r*Math.sin(theta));const p=surface(n);
      if(p.y<0.035||skip?.(p))continue;
      const nor=normal(n);
      const flow=V((rnd()-.5)*.80,-1,(rnd()-.5)*.55);
      flow.addScaledVector(nor,-flow.dot(nor));
      if(flow.lengthSq()<.00001)flow.set(1,0,0).addScaledVector(nor,-nor.x);
      flow.normalize();
      const side=nor.clone().cross(flow).normalize();
      const len=length*(.65+rnd()*.70),w=len*(.038+rnd()*.035);
      const q=p.clone().sub(pivot).addScaledVector(nor,-.001);
      const mid=q.clone().addScaledVector(nor,len*.56).addScaledVector(flow,len*.27);
      const tip=q.clone().addScaledVector(nor,len*.68).addScaledVector(flow,len*.88);
      const c=paint(p,nor).multiplyScalar(.91+rnd()*.16);
      const k=verts.length/3;
      for(const [v,shade] of [[q.clone().addScaledVector(side,w),.94],[q.clone().addScaledVector(side,-w),.94],[mid.clone().addScaledVector(side,w*.52),1.02],[mid.clone().addScaledVector(side,-w*.52),1.02],[tip,1.06]] as [Vector3,number][]){
        verts.push(v.x,v.y,v.z);cols.push(c.r*shade,c.g*shade,c.b*shade);normals.push(nor.x,nor.y,nor.z);
      }
      idx.push(k,k+1,k+3,k,k+3,k+2,k+2,k+3,k+4);
    }
    const fg=new BufferGeometry();fg.setAttribute("position",new Float32BufferAttribute(verts,3));fg.setAttribute("color",new Float32BufferAttribute(cols,3));fg.setIndex(idx);fg.setAttribute("normal",new Float32BufferAttribute(normals,3));fg.computeBoundingSphere();
    const fuzz=new Mesh(fg,fibers);fuzz.name=name+" / combed plush fur";parent.add(fuzz);
  }
  const zero=V(0,0,0);
  furShape(root,zero,"Rounded body",V(0,.48,-.045),V(.46,.47,.40),bodyPaint,10000,.047);
  furShape(chest,chestPivot,"Soft white bib",V(0,.66,.17),V(.34,.37,.29),bodyPaint,8500,.063);
  // The continuous cheek/muzzle deformation avoids visible glued-on muzzle balls.
  furShape(head,headPivot,"Broad sculpted Holland lop face",V(0,1.27,.13),V(.455,.367,.35),headPaint,17000,.043,0,(p,n)=>{
    // Wide lower face and two rounded muzzle lobes integrated in one continuous surface.
    const low=Math.exp(-Math.pow((p.y-1.16)/.16,2));
    p.x*=1+.16*low;
    if(n.z>0){
      const cheek=Math.exp(-Math.pow((Math.abs(p.x)-.17)/.16,2)-Math.pow((p.y-1.18)/.115,2));
      const bridge=Math.exp(-Math.pow(p.x/.11,2)-Math.pow((p.y-1.28)/.12,2));
      p.z+=(.185*cheek+.063*bridge)*smooth(0,.55,n.z);
    }
  },p=>Math.abs(Math.abs(p.x)-.275)<.075&&Math.abs(p.y-1.365)<.09&&p.z>.31||Math.abs(p.x)<.055&&Math.abs(p.y-1.235)<.04&&p.z>.45);
  for(const s of [-1,1]){
    const suffix=s<0?"L":"R";
    const hip=V(s*.30,.37,-.05),fore=V(s*.19,.53,.26),earBase=V(s*.36,1.52,.05);
    const hind=joint("Hind."+suffix,hip);
    const leg=joint("Fore."+suffix,fore,chest,chestPivot);
    const ear=joint("Ear."+suffix,earBase,head,headPivot);
    furShape(hind,hip,"Rounded haunch "+suffix,V(s*.34,.34,-.035),V(.245,.33,.35),paintGrey,6900,.05);
    furShape(hind,hip,"Tucked hind paw "+suffix,V(s*.34,.105,-.035),V(.165,.105,.20),paintGrey,2300,.037);
    // The front paws extend in front of the chest and are independent of the haunches.
    // One uninterrupted foreleg surface: broader rounded foot, taper at wrist, shoulder blends into bib.
    furShape(leg,fore,"Continuous white foreleg and toes "+suffix,V(s*.18,.286,.36),V(.126,.278,.145),forePaint,6300,.038,0,(p,n)=>{
      const foot=1-smooth(.12,.27,p.y);
      p.x=s*.18+(p.x-s*.18)*(1+.28*foot);
      p.z+=.11*foot;
      if(n.z>.2&&p.y<.19){
        const toe=Math.cos((p.x-s*.18)*65);
        p.z+=.009*toe*smooth(.2,.7,n.z)*(1-smooth(.12,.19,p.y));
      }
    });
    // Lop ears bow outward, with a rounded tip and peach inner velvet.
    furShape(ear,earBase,"Wide grey lop ear "+suffix,V(s*.495,1.12,.10),V(.168,.433,.125),(p,n)=>{
      // Only the medial edge shows a slim peach lining, the broad exterior stays grey.
      const medial=smooth(.17,.90,-s*n.x);
      const inner=medial*smooth(.0,.75,n.z)*smooth(.73,.91,p.y)*(1-smooth(1.39,1.49,p.y));
      return grey.clone().lerp(peach,inner*.92);
    },10000,.043,s*.37,(p,n)=>{p.z+=.13*(1-smooth(.74,1.48,p.y))+.035*Math.abs(n.x);});
    // Dark brown iris, dark pupil and small catchlights; not oversized black beads.
    const ex=s*.275,ey=1.365,ez=.377;
    solid(head,headPivot,"Dark eye rim "+suffix,V(ex,ey,ez),V(.064,.084,.039),dark,0,s*.24);
    solid(head,headPivot,"Warm iris "+suffix,V(ex+s*.007,ey,ez+.019),V(.052,.070,.027),iris,0,s*.24);
    solid(head,headPivot,"Dark pupil "+suffix,V(ex+s*.006,ey+.002,ez+.039),V(.040,.056,.018),dark,0,s*.24);
    solid(head,headPivot,"Eye catchlight "+suffix,V(ex-.012,ey+.026,ez+.056),V(.009,.011,.004),shine);
    solid(head,headPivot,"Eye catchlight small "+suffix,V(ex+.017,ey-.022,ez+.054),V(.003,.004,.002),shine);
  }
  furShape(root,zero,"Fluffy cream tail",V(.09,.27,-.39),V(.17,.16,.16),paintIvory,2700,.046);
  solid(head,headPivot,"Soft pink nose",V(0,1.245,.590),V(.053,.027,.023),nose);
  solid(head,headPivot,"Nose center",V(0,1.230,.594),V(.020,.021,.020),nose);
  function line(name:string,points:Vector3[],radius:number,mat:MeshStandardMaterial){
    const tube=new TubeGeometry(new CatmullRomCurve3(points.map(p=>p.clone().sub(headPivot))),20,radius,5,false);
    const m=new Mesh(tube,mat);m.name=name;head.add(m);
  }
  line("Philtrum",[V(0,1.218,.607),V(0,1.190,.592),V(0,1.160,.572)],.003,mouth);
  for(const s of [-1,1]){
    line("Natural mouth",[V(0,1.160,.572),V(s*.029,1.148,.572),V(s*.052,1.150,.566)],.0025,mouth);
    for(let i=0;i<4;i++){
      line("Fine whisker",[V(s*.21,1.15+i*.023,.577),V(s*.36,1.15+i*.035,.60),V(s*.59,1.12+i*.052,.50)],.0011,whisker);
    }
  }
  return root;
}
