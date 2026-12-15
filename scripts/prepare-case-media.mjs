import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
const root=path.join(process.cwd(),"public"),out=path.join(root,"case-media");
await fs.mkdir(out,{recursive:true});
const source=(p)=>path.join(root,"case-studies",p);
const save=(img,name)=>img.webp({quality:86}).toFile(path.join(out,name+".webp"));
await save(sharp(source("admission-hub/dragon-boat-and-coop-creative.png")).extract({left:206,top:115,width:343,height:319}),"admission-social");
const xml=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;");
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const label=(x,y,s,sz=7,c="#fff",weight=500)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${sz}" font-weight="${weight}" fill="${c}">${xml(s)}</text>`;
async function patched(file,name,w,h,viewW,viewH,markup){
 const layer=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${viewW} ${viewH}">${markup}</svg>`);
 await save(sharp(source("ea-community-concept/"+file)).composite([{input:layer}]),name);
}
const sideDates=[["Sat · 2 PM",246],["Sun · 11 AM",288],["Fri · 6 PM",330]].map(([v,y])=>rect(563,y,90,9,"#f0f0f0")+label(564,y+7,v,5.5,"#596169")).join("");
await patched("Community Screen.png","ea-community",1512,982,660,429,
 rect(146,173,110,13,"#104750")+label(150,182,"Sample schedule · Sat 10 AM",6.5,"#fff")+
 rect(130,373,220,20,"#f0f0f0")+label(132,386,"Players who share your interests",8.1,"#24282d",600)+sideDates);
let search=sideDates;
const communities=["The Art Guild","Pixel & Palette","Creative Arcade"],events=["Sketch & Share","Digital Art Walk","Gallery Game Night"],times=["Sat · 10 AM","Sun · 2 PM","Fri · 6 PM"];
for(let i=0;i<3;i++){
 const x=[132,255,379][i];
 search+=rect(x+5,151,104,29,"#1d2831")+label(x+8,162,communities[i],8,"#fff",600)+label(x+8,173,["Art & illustration","Digital art","Creative games"][i],5.8,"#cad4de");
 search+=rect(x+4,309,105,36,"#202932")+label(x+8,319,times[i],6,"#d6dce3")+label(x+8,330,events[i],7,"#ffb378",600)+label(x+8,340,"Illustrative event",5.5,"#cdd5de");
}
await patched("Community Screen_Interest inserted.png","ea-interest",1512,982,660,429,search);
let event="";
const names=["Squad Strategy Night","Indie Creator Meetup","Playbook Workshop","Ultimate Team Meetup"];
for(let i=0;i<4;i++){
 const x=[48,250,451,652][i];
 event+=rect(x,150,192,127,"#22112e")+label(x+12,169,["Sat · 10 AM","Sun · 2 PM","Wed · 6 PM","Fri · 5 PM"][i],12,"#ffb378")+label(x+12,194,names[i],13,"#fff",600)+label(x+12,217,"Sample community event",11,"#d8cadf");
}
await patched("Screenshot 2023-06-16 at 9.33 1.png","ea-events",1475,594,900,362,event);
console.log("Prepared 4 editorial media derivatives");

async function optimizeBrandGallery(dir){
 for(const e of await fs.readdir(dir,{withFileTypes:true})){
  const file=path.join(dir,e.name);
  if(e.isDirectory()){await optimizeBrandGallery(file);continue;}
  if(!/\.(png|jpe?g)$/i.test(e.name))continue;
  const rel=path.relative(source("phyphyya"),file).replace(/\.(png|jpe?g)$/i,".webp");
  const dest=path.join(out,"phyphyya",rel);
  await fs.mkdir(path.dirname(dest),{recursive:true});
  await sharp(file).resize({width:1400,height:1400,fit:"inside",withoutEnlargement:true}).webp({quality:81}).toFile(dest);
 }
}
await optimizeBrandGallery(source("phyphyya"));
console.log("Optimized HaphyLiving gallery");
