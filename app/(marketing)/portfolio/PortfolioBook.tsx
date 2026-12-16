"use client";
import {useEffect,useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {MARKETING_SELECTED_WORK,type MarketingWorkItem} from "@/lib/marketing-work";
import {EInvoiceHomeProjectCover} from "@/app/components/EInvoiceHomeProjectCover";
import {MinaHomeProjectCover} from "@/app/components/MinaHomeProjectCover";
import styles from "./portfolio-book.module.css";

const order=["e-invoice-app","ai-marketplace","baskin-robbins","phyphyya","government-backend","momi-animal-health","admission-hub","atlas-nova","ea-community-concept"];
const short:Record<string,string>={"e-invoice-app":"Taiwan Uniform Invoice App","ai-marketplace":"MINA · AI Marketplace","baskin-robbins":"Baskin Robbins · 31 Club","phyphyya":"HaphyLiving","government-backend":"Government Backend Platform","momi-animal-health":"MOMI Animal Health","admission-hub":"Admission Hub","atlas-nova":"AtlasNova","ea-community-concept":"EA · Community & Social Discovery","mina-social":"MINA · Instagram & Launch"};
const social:MarketingWorkItem={slug:"mina-social",href:"/case-studies/ai-marketplace#social-launch",title:short["mina-social"],description:"",portfolioFocus:"marketing",disciplineTags:[],year:"",cover:{kind:"image",src:"/case-studies/mina/instagram/portfolio-mockup-instagram-1.png"}};
const projects=[...order.flatMap(slug=>MARKETING_SELECTED_WORK.filter(item=>item.slug===slug)),social];
const count=Math.ceil(projects.length/2);
function Page({item,index}:{item:MarketingWorkItem;index:number}){
 return <a className={styles.page+" group"} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={short[item.slug]+", opens in a new tab"}>
   <div className={styles.art}>
     {item.cover.kind==="e-invoice"?<EInvoiceHomeProjectCover/>:item.cover.kind==="mina"?<MinaHomeProjectCover/>:<Image src={item.cover.src} alt={short[item.slug]} fill sizes="(max-width: 700px) 90vw, 44vw" className={styles.image} unoptimized={item.coverUnoptimized}/>}
   </div>
   <div className={styles.titleRow}><h2>{short[item.slug]||item.title}</h2><span aria-hidden="true">↗</span></div>
   <span className={styles.folio}>{String(index+1).padStart(2,"0")}</span>
 </a>;
}
export default function PortfolioBook(){
 const [spread,setSpread]=useState(0);
 const [indexOpen,setIndexOpen]=useState(false);
 const go=(n:number)=>setSpread(Math.max(0,Math.min(count-1,n)));
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)return;if(e.key==="ArrowRight"){e.preventDefault();setSpread(n=>Math.min(count-1,n+1));}if(e.key==="ArrowLeft"){e.preventDefault();setSpread(n=>Math.max(0,n-1));}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[]);
 return <main className={styles.room}>
  <header className={styles.header}><Link href="/" className={styles.back}>← Back to room</Link><div><h1>My Work</h1><p>Angela Yang</p></div><button className={styles.back} onClick={()=>setIndexOpen(v=>!v)} aria-expanded={indexOpen} aria-controls="work-index">{indexOpen?"Close index":"All 10 projects"}</button></header>
  {indexOpen&&<nav id="work-index" className={styles.index} aria-label="All projects">{projects.map((item,i)=><a key={item.slug} href={item.href} target="_blank" rel="noopener noreferrer"><span>{String(i+1).padStart(2,"0")}</span>{short[item.slug]} <span>↗</span></a>)}</nav>}
  <div className={styles.book} key={spread}>{projects.slice(spread*2,spread*2+2).map((item,i)=><Page key={item.slug} item={item} index={spread*2+i}/>)}</div>
  <nav className={styles.controls} aria-label="Turn portfolio pages"><button onClick={()=>go(spread-1)} disabled={spread===0} aria-label="Previous two pages">← Previous</button><div className={styles.pager}><span aria-live="polite">{String(spread*2+1).padStart(2,"0")}–{String(spread*2+2).padStart(2,"0")} / 10</span><div className={styles.dots}>{Array.from({length:count},(_,i)=><button key={i} aria-label={"Pages "+(i*2+1)+" and "+(i*2+2)} aria-current={i===spread?"page":undefined} onClick={()=>go(i)}/>)}</div></div><button onClick={()=>go(spread+1)} disabled={spread===count-1} aria-label="Next two pages">Next →</button></nav>
 </main>;
}
