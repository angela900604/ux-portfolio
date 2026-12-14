import {
  BufferGeometry, Color, Float32BufferAttribute, Group, Mesh,
  MeshStandardMaterial, SphereGeometry, Vector3, CatmullRomCurve3, TubeGeometry,
  DoubleSide,
} from "three";

// Reference-driven, fully three-dimensional lop. +Z is forward; Y is up.
// Articulated groups share the existing actor's pose names.
type Paint = (p: Vector3, n: Vector3) => Color;
type Deform = (p: Vector3, n: Vector3) => void;
const grey = new Color("#9c9eac");
const ivory = new Color("#fff2df");
const peach = new Color("#bd8b76");
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v-a)/(b-a)));
  return t*t*(3-2*t);
};
const paintGrey: Paint = () => grey.clone();
const paintIvory: Paint = () => ivory.clone();
const headPaint: Paint = (p) => {
  const lower = 1-smooth(1.12,1.43,p.y);
  const stripe = 0.13+0.13*lower;
  const blaze = (1-smooth(stripe-0.035,stripe+0.065,Math.abs(p.x)))*smooth(-0.08,0.22,p.z);
  const muzzle = (1-smooth(1.16,1.29,p.y))*smooth(0.18,0.40,p.z);
  return grey.clone().lerp(ivory,Math.max(blaze,muzzle));
};
const bodyPaint: Paint = (p) => {
  const bib = (1-smooth(0.16,0.29,Math.abs(p.x)))*smooth(0.13,0.35,p.z)*smooth(0.27,0.51,p.y);
  return grey.clone().lerp(ivory,bib);
};
const forePaint: Paint = (p) => grey.clone().lerp(ivory,1-smooth(0.32,0.54,p.y));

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
    const verts:number[]=[],cols:number[]=[],idx:number[]=[];
    for(let i=0;i<count;i++){
      const y=rnd()*2-1,theta=rnd()*Math.PI*2,r=Math.sqrt(1-y*y);
      const n=V(r*Math.cos(theta),y,r*Math.sin(theta));const p=surface(n);
      if(p.y<0.035||skip?.(p))continue;
      const nor=normal(n);
      const flow=V((rnd()-.5)*.45,-1,(rnd()-.5)*.38);
      flow.addScaledVector(nor,-flow.dot(nor));
      if(flow.lengthSq()<.00001)flow.set(1,0,0).addScaledVector(nor,-nor.x);
      flow.normalize();
      const side=nor.clone().cross(flow).normalize();
      const len=length*(.65+rnd()*.70),w=len*(.065+rnd()*.08);
      const q=p.clone().sub(pivot).addScaledVector(nor,-.001);
      const mid=q.clone().addScaledVector(nor,len*.38).addScaledVector(flow,len*.36);
      const tip=q.clone().addScaledVector(nor,len*.48).addScaledVector(flow,len*.94);
      const c=paint(p,nor).multiplyScalar(.79+rnd()*.32);
      const k=verts.length/3;
      for(const [v,shade] of [[q.clone().addScaledVector(side,w),.82],[q.clone().addScaledVector(side,-w),.82],[mid.clone().addScaledVector(side,w*.52),1.05],[mid.clone().addScaledVector(side,-w*.52),1.05],[tip,1.13]] as [Vector3,number][]){
        verts.push(v.x,v.y,v.z);cols.push(c.r*shade,c.g*shade,c.b*shade);
      }
      idx.push(k,k+1,k+3,k,k+3,k+2,k+2,k+3,k+4);
    }
    const fg=new BufferGeometry();fg.setAttribute("position",new Float32BufferAttribute(verts,3));fg.setAttribute("color",new Float32BufferAttribute(cols,3));fg.setIndex(idx);fg.computeVertexNormals();fg.computeBoundingSphere();
    const fuzz=new Mesh(fg,fibers);fuzz.name=name+" / combed plush fur";parent.add(fuzz);
  }
  const zero=V(0,0,0);
  furShape(root,zero,"Rounded body",V(0,.50,-.04),V(.44,.49,.38),bodyPaint,7000,.038);
  furShape(chest,chestPivot,"Soft white bib",V(0,.67,.15),V(.32,.36,.28),bodyPaint,5000,.046);
  // The continuous cheek/muzzle deformation avoids visible glued-on muzzle balls.
  furShape(head,headPivot,"Round lop face",V(0,1.25,.11),V(.425,.407,.355),headPaint,10500,.032,0,(p,n)=>{
    if(n.z>0){
      const cheek=Math.exp(-Math.pow((Math.abs(p.x)-.16)/.17,2)-Math.pow((p.y-1.13)/.13,2));
      p.z+=.12*cheek*smooth(0,.55,n.z);
      p.x*=1+.065*cheek;
    }
  },p=>Math.abs(Math.abs(p.x)-.245)<.083&&Math.abs(p.y-1.35)<.10&&p.z>.31||Math.abs(p.x)<.07&&Math.abs(p.y-1.19)<.045&&p.z>.40);
  for(const s of [-1,1]){
    const suffix=s<0?"L":"R";
    const hip=V(s*.30,.37,-.05),fore=V(s*.19,.51,.26),earBase=V(s*.35,1.48,.05);
    const hind=joint("Hind."+suffix,hip);
    const leg=joint("Fore."+suffix,fore,chest,chestPivot);
    const ear=joint("Ear."+suffix,earBase,head,headPivot);
    furShape(hind,hip,"Rounded haunch "+suffix,V(s*.32,.34,-.045),V(.235,.32,.32),paintGrey,4200,.038);
    furShape(hind,hip,"Tucked hind paw "+suffix,V(s*.35,.105,.08),V(.155,.095,.24),paintGrey,1200,.021);
    // The front paws extend in front of the chest and are independent of the haunches.
    furShape(leg,fore,"White foreleg "+suffix,V(s*.18,.30,.31),V(.107,.24,.13),forePaint,2500,.028);
    furShape(leg,fore,"White front paw "+suffix,V(s*.18,.115,.42),V(.135,.108,.17),paintIvory,2300,.023,0,(p,n)=>{
      if(n.z>.25){const toe=Math.cos((p.x-s*.18)*65);p.z+=.007*toe*smooth(.25,.7,n.z);}
    });
    // Lop ears bow outward, with a rounded tip and peach inner velvet.
    furShape(ear,earBase,"Floppy ear "+suffix,V(s*.465,1.12,.085),V(.155,.405,.105),(p,n)=>{
      const inner=smooth(.075,.16,p.z)*smooth(.25,.8,n.z)*smooth(.78,.90,p.y)*(1-smooth(1.43,1.51,p.y));
      return grey.clone().lerp(peach,inner*.85);
    },6200,.029,s*.30,(p,n)=>{p.z+=.10*(1-smooth(.76,1.46,p.y))+.035*Math.abs(n.x);});
    // Dark brown iris, dark pupil and small catchlights; not oversized black beads.
    const ex=s*.245,ey=1.35,ez=.389;
    solid(head,headPivot,"Dark eye rim "+suffix,V(ex,ey,ez),V(.076,.090,.047),dark,0,s*.24);
    solid(head,headPivot,"Warm iris "+suffix,V(ex+s*.007,ey,ez+.028),V(.061,.073,.033),iris,0,s*.24);
    solid(head,headPivot,"Dark pupil "+suffix,V(ex+s*.006,ey+.002,ez+.052),V(.046,.058,.023),dark,0,s*.24);
    solid(head,headPivot,"Eye catchlight "+suffix,V(ex-.014,ey+.028,ez+.072),V(.012,.014,.005),shine);
    solid(head,headPivot,"Eye catchlight small "+suffix,V(ex+.020,ey-.023,ez+.070),V(.004,.005,.003),shine);
  }
  furShape(root,zero,"Fluffy cream tail",V(.09,.27,-.39),V(.17,.16,.16),paintIvory,2700,.046);
  solid(head,headPivot,"Soft pink nose",V(0,1.195,.535),V(.056,.030,.028),nose);
  solid(head,headPivot,"Nose center",V(0,1.179,.540),V(.023,.025,.022),nose);
  function line(name:string,points:Vector3[],radius:number,mat:MeshStandardMaterial){
    const tube=new TubeGeometry(new CatmullRomCurve3(points.map(p=>p.clone().sub(headPivot))),20,radius,5,false);
    const m=new Mesh(tube,mat);m.name=name;head.add(m);
  }
  line("Philtrum",[V(0,1.172,.553),V(0,1.146,.554),V(0,1.121,.548)],.004,mouth);
  for(const s of [-1,1]){
    line("Natural mouth",[V(0,1.121,.548),V(s*.031,1.109,.548),V(s*.061,1.114,.540)],.003,mouth);
    for(let i=0;i<4;i++){
      line("Fine whisker",[V(s*.17,1.14+i*.024,.51),V(s*.32,1.13+i*.035,.57),V(s*.53,1.10+i*.052,.49)],.0011,whisker);
    }
  }
  return root;
}
