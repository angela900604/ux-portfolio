"use client";
import Image from "next/image";
import {useState} from "react";
import type {CaseMedia} from "@/lib/case-editorial-data";
function MediaTile({item,priority,compact}:{item:CaseMedia;priority:boolean;compact:boolean}){
 const [loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false);
 return <div className={`case-media-tile ${loaded?"is-loaded":""}`}>
  {!loaded&&!failed&&<span className="case-skeleton" aria-hidden="true"/>}
  {!failed?<Image src={item.src} alt={item.alt} fill sizes={compact?"(max-width:640px) 90vw, 480px":"(max-width:640px) 90vw, 950px"} quality={75} priority={priority} onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)} className="object-contain"/>:<span className="case-media-error">Image unavailable</span>}
 </div>;
}
export function CaseMediaStrip({media,priority=false,compact=false}:{media:readonly CaseMedia[];priority?:boolean;compact?:boolean}){
 return <div className={`case-media-strip ${compact?"case-media-compact":""}`}><div className="case-media-grid" data-count={media.length} style={{gridTemplateColumns:`repeat(${media.length},minmax(0,1fr))`}}>{media.map(item=><figure key={item.src} className="case-media-item"><MediaTile item={item} priority={priority} compact={compact}/>{!compact&&<figcaption>{item.alt}</figcaption>}</figure>)}</div></div>;
}
