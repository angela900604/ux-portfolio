"use client";

import { useReducedMotion } from "framer-motion";
import { RoomInfo } from "./room-info";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  HAPHY_LIVING_PRODUCT_IMAGES,
  HAPHY_LIVING_SHOP_INSTAGRAM_URL,
  HAPHY_LIVING_SHOP_URL,
} from "@/app/content/haphy-living";
import { BEYOND_PHOTOGRAPHY_GALLERY } from "@/app/content/beyond-design-gallery";

const LINKEDIN_URL = "https://www.linkedin.com/in/angelayangg/";
const RESUME_URL = "/resume/AngelaYang_Resume.pdf";
const PROFILE_SRC = "/about/profile-v2.png";
const RESEARCH_SRC = "/about/user-interviews-collage.png";

const TRAVEL = ["hong-kong.png", "budapest.png", "hallstatt-mist.png", "sf-golden-gate-beach.png"]
  .map((file) => BEYOND_PHOTOGRAPHY_GALLERY.find((item) => item.src.endsWith(file)))
  .filter((item): item is (typeof BEYOND_PHOTOGRAPHY_GALLERY)[number] => Boolean(item));

import { MARKETING_SELECTED_WORK } from "@/lib/marketing-work";
import { EInvoiceHomeProjectCover } from "@/app/components/EInvoiceHomeProjectCover";
import { MinaHomeProjectCover } from "@/app/components/MinaHomeProjectCover";
const order=["e-invoice-app","ai-marketplace","baskin-robbins","phyphyya","government-backend","momi-animal-health","admission-hub","atlas-nova","ea-community-concept"];
const titles:Record<string,string>={"e-invoice-app":"Taiwan Uniform Invoice App","ai-marketplace":"MINA · AI Marketplace","baskin-robbins":"Baskin Robbins · 31 Club","phyphyya":"HaphyLiving","government-backend":"Government Backend Platform","momi-animal-health":"MOMI Animal Health","admission-hub":"Admission Hub","atlas-nova":"AtlasNova","ea-community-concept":"EA · Community & Social Discovery","mina-social":"MINA · Instagram & Launch"};
const summaries:Record<string,string>={"e-invoice-app":"Redesigned Taiwan’s government e-invoice app to make everyday tasks accessible to teens, older adults, people with low vision and foreign residents.","ai-marketplace":"Designed an AI-powered marketplace that helps local parents list, discover and pass on pre-loved essentials with greater ease and trust.","baskin-robbins":"Designed a Taiwan membership and loyalty experience in collaboration with Japan HQ, from discovery to voucher redemption.","phyphyya":"Created an original pet-lifestyle brand inspired by Haphy, bringing illustration, physical products and an online shop together.","government-backend":"Designed a role-based administrative platform for 600+ government staff managing e-invoice lottery operations.","momi-animal-health":"Created brand, social and retail experiences for a rabbit-care business, supporting ecommerce and community engagement.","admission-hub":"Developed social storytelling and digital marketing to help international students explore studying and living in Canada.","atlas-nova":"Designed AI-assisted document generation for an enterprise macOS platform, making complex workflows more approachable.","ea-community-concept":"Explored how gamers could discover communities and build social connections during a 24-hour design hackathon.","mina-social":"Developed Instagram and launch campaign artwork that connected MINA’s product identity with everyday parenting moments."};
const workTags:Record<string,string[]>={"e-invoice-app":["User research","Interviews","Accessibility","Usability testing"],"ai-marketplace":["Product design","AI interaction","Design system"],"baskin-robbins":["UI/UX","Loyalty design","Cross-market collaboration"],"phyphyya":["Brand identity","Illustration","Ecommerce"],"government-backend":["B2B UX","Information architecture","Role-based design"],"momi-animal-health":["Graphic design","Social media","Ecommerce"],"admission-hub":["Content strategy","Social media","SEO"],"atlas-nova":["Enterprise AI","UI design","Task flows"],"ea-community-concept":["User research","Personas","Prototyping"],"mina-social":["Campaign design","Instagram","Visual storytelling"]};
const projects=[...order.flatMap(slug=>MARKETING_SELECTED_WORK.filter(item=>item.slug===slug)),{slug:"mina-social",href:"/case-studies/ai-marketplace#social-launch",cover:{kind:"image" as const,src:"/case-studies/mina/instagram/portfolio-mockup-instagram-1.png"}}];
function WorkPage({index,side,turning=false}:{index:number;side:"left"|"right";turning?:boolean}){
 const item=projects[index*2+(side==="right"?1:0)];
 if(!item)return null;
 const cover=item.cover;
 const src=cover.kind==="e-invoice"?"/home/e-invoice-flagship-cover.png":cover.kind==="mina"?"/case-studies/mina/mina-ai-hero.png":cover.src;
 return <div className="work-journal-project"><a href={item.href} target="_blank" rel="noopener noreferrer" className="work-journal-art group" aria-label={titles[item.slug]+", opens in a new tab"}>{!turning&&cover.kind==="e-invoice"?<EInvoiceHomeProjectCover/>:!turning&&cover.kind==="mina"?<MinaHomeProjectCover/>:<img src={src} alt={titles[item.slug]}/>}</a><a className="work-journal-title" href={item.href} target="_blank" rel="noopener noreferrer"><h2 className="story-title">{titles[item.slug]}</h2><span aria-hidden="true">↗</span></a><p className="story-body">{summaries[item.slug]}</p><div className="work-journal-tags" aria-label="Design disciplines">{workTags[item.slug]?.map(tag=><span key={tag}>{tag}</span>)}</div></div>;
}
function BookPage({index,side,work,turning=false}:{index:number;side:"left"|"right";work:boolean;turning?:boolean}){return work?<WorkPage index={index} side={side} turning={turning}/>:<Page index={index} side={side}/>;}


function Photo({
  src,
  alt,
  caption,
  contain = false,
  compact = false,
}: {
  src: string;
  alt: string;
  caption?: string;
  contain?: boolean;
  compact?: boolean;
}) {
  return (
    <figure className="story-photo-wrap">
      <div className="story-photo">
        <img src={src} alt={alt} className={contain ? "is-contain" : compact ? "is-compact" : undefined} />
      </div>
      {caption && <figcaption className="story-caption">{caption}</figcaption>}
    </figure>
  );
}

// Four spreads, each composed of two real facing paper pages.
function Page({index,side}:{index:number;side:"left"|"right"}){
  const left=side==="left";
  if(index===0)return left?
    <Photo src={PROFILE_SRC} alt="Angela Yang — profile photo" contain/>:
    <div><h2 className="story-title">Hello, I&apos;m Angela.</h2><p className="story-sub">Product &amp; Brand Designer</p><p className="story-body">Based in Vancouver, I design digital products and brands that connect people, creativity, and everyday life.</p></div>;
  if(index===1)return left?
    <div><h2 className="story-title">Designing with curiosity.</h2><p className="story-body">I love understanding people, asking questions, and turning insights into meaningful experiences.</p><p className="story-body">User research, focus groups, interviews, usability testing, and working with engineers and product managers.</p></div>:
    <Photo src={RESEARCH_SRC} alt="Angela facilitating user research and interviews" contain/>;
  if(index===2)return left?
    <div><h2 className="story-title">Life with Haphy.</h2><p className="story-body">HaphyLiving is my little corner of creativity, inspired by my bunny and a love for thoughtful everyday objects.</p><p className="story-body flex flex-wrap gap-4"><a className="story-link" href={HAPHY_LIVING_SHOP_URL} target="_blank" rel="noopener noreferrer">Shop</a><a className="story-link" href={HAPHY_LIVING_SHOP_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a></p></div>:
    <div className="journal-gallery">{HAPHY_LIVING_PRODUCT_IMAGES.map(item=><Photo key={item.src} src={item.src} alt={item.alt} compact/>)}</div>;
  return left?
    <div><h2 className="story-title">Collecting little moments.</h2><p className="story-body">Finding inspiration in new places, different cultures, and the beauty of everyday life.</p></div>:
    <div className="journal-gallery">{TRAVEL.map(item=><Photo key={item.src} src={item.src} alt={item.alt} compact/>)}</div>;
}

const STRIPS=18;
// A flexible sheet is divided into narrow connected strips. At every frame
// integrate the sheet's curved tangent from its bound edge to its free edge.
// Both sides carry the actual corresponding pages, not a blank rigid card.
function SoftLeaf({from,to,direction,width,height,done,work}:{from:number;to:number;direction:number;width:number;height:number;done:()=>void;work:boolean}){
  const strips=useRef<(HTMLDivElement|null)[]>([]);
  const finish=useRef(done);finish.current=done;
  useLayoutEffect(()=>{
    if(!width||!height)return;
    let raf=0;const start=performance.now();
    const frame=(now:number)=>{
      const t=Math.min(1,(now-start)/1650),ease=t*t*(3-2*t);
      const p=direction>0?ease:1-ease;
      const bend=Math.sin(Math.PI*p)*1.25;
      const step=width/STRIPS;
      let x=0,z=0;
      for(let i=0;i<STRIPS;i++){
        const u=(i+.5)/STRIPS,angle=-Math.PI*p+bend*(u-.5)*2;
        const el=strips.current[i];
        if(el){
          el.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${angle}rad)`;
          el.style.setProperty("--fold",String(.06+.27*Math.abs(Math.sin(angle))*(.35+.65*u)));
        }
        x+=Math.cos(angle)*step;z-=Math.sin(angle)*step;
      }
      if(t<1)raf=requestAnimationFrame(frame);else finish.current();
    };
    frame(start);return()=>cancelAnimationFrame(raf);
  },[from,to,direction,width,height]);
  const right=direction>0?from:to,left=direction>0?to:from;
  const step=width/STRIPS;
  return <div className="soft-leaf" aria-hidden="true" inert style={{height,width}}>
    {Array.from({length:STRIPS},(_,i)=><div key={i} className="soft-strip" ref={el=>{strips.current[i]=el;}} style={{width:step+.65,height}}>
      <div className="soft-face front"><div className="journal-sheet right" style={{width,height,left:-i*step}}><div className="journal-page-content"><BookPage index={right} side="right" work={work} turning/></div></div><i/></div>
      <div className="soft-face back"><div className="journal-sheet left" style={{width,height,left:-(STRIPS-1-i)*step}}><div className="journal-page-content"><BookPage index={left} side="left" work={work} turning/></div></div><i/></div>
    </div>)}
  </div>;
}

export function AngelasStorybook({
  soundOn,
  onToggleSound,
  onPageSound,
  onClose,
  work=false,
}: {
  soundOn: boolean;
  onToggleSound: () => void;
  onPageSound: () => void;
  onClose: () => void;
  work?:boolean;
}) {
  const PAGE_COUNT=work?5:4;
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [infoOpen,setInfoOpen]=useState(false);
  const [flip,setFlip]=useState<{from:number;to:number;direction:number}|null>(null);
  const flipping=useRef(false);
  const book = useRef<HTMLDivElement>(null);
  const dialog=useRef<HTMLDivElement>(null);
  const pages=useRef<HTMLDivElement>(null);
  const [size,setSize]=useState({width:0,height:0});
  useLayoutEffect(()=>{const el=pages.current;if(!el)return;const update=()=>setSize({width:el.clientWidth/2,height:el.clientHeight});update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect();},[]);
  const swipe = useRef<{x:number;y:number;id:number;direction:number}|null>(null);
  const sound = useRef(soundOn);
  sound.current = soundOn;


  useEffect(() => {
    const node = book.current;
    const previous = document.activeElement as HTMLElement | null;
    node?.focus();
    return () => previous?.focus();
  }, []);

  function turn(direction:number) {
    if(flipping.current)return;
    const next=Math.max(0,Math.min(PAGE_COUNT-1,index+direction));
    if(next===index)return;
    if(reduced||!size.width||!size.height){setIndex(next);if(sound.current)onPageSound();return;}
    flipping.current=true;
    setFlip({from:index,to:next,direction});
    if(sound.current)onPageSound();
  }
  function finishTurn(){
    if(!flip)return;
    setIndex(flip.to);setFlip(null);flipping.current=false;
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if(infoOpen){setInfoOpen(false);return;}
        onClose();
      } else if (infoOpen && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
        return;
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        turn(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        turn(-1);
      } else if (event.key === "Tab" && dialog.current) {
        const items = [...dialog.current.querySelectorAll<HTMLElement>("button, a")].filter(
          (item) => !item.hasAttribute("disabled") && !item.closest("[inert]"),
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div ref={dialog} role="dialog" aria-modal="true" aria-label={work?"My Work — portfolio book":"About Angela — photo journal"}
      className="absolute inset-0 z-30 grid place-items-center bg-[#1a100c]/28 p-3 sm:p-6 cursor-pointer"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-end gap-2 p-4">
        <button type="button" className="haphy-room-control pointer-events-auto grid h-10 w-10 place-items-center rounded-full border text-sm"
          aria-label={soundOn?"Mute audio":"Unmute audio"} aria-pressed={soundOn} onClick={onToggleSound}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/>{soundOn?<><path d="M16 8a6 6 0 0 1 0 8"/><path d="M19 5a10 10 0 0 1 0 14"/></>:<path d="m16 9 5 6m0-6-5 6"/>}</svg>
        </button>
        <button type="button" className="haphy-room-control pointer-events-auto grid h-10 w-10 place-items-center rounded-full border text-sm" aria-label="About this room" aria-expanded={infoOpen} aria-controls={infoOpen?"haphy-room-info":undefined} onClick={()=>setInfoOpen(v=>!v)}>i</button>
      </div>
      {infoOpen&&<RoomInfo onClose={()=>setInfoOpen(false)} closeLabel="Close info" />}
      <div ref={book} tabIndex={-1}
        className="story-book relative select-none cursor-auto"
        style={{touchAction:"pan-y"}}
        onPointerDown={(event) => {
          if(event.button !== 0 || (event.target as HTMLElement).closest("button,a")) return;
          const direction=Number((event.target as HTMLElement).closest("[data-page-turn]")?.getAttribute("data-page-turn")??0);
          swipe.current={x:event.clientX,y:event.clientY,id:event.pointerId,direction};
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerCancel={()=>{swipe.current=null;}}
        onPointerUp={(event)=>{
          const start=swipe.current;swipe.current=null;
          if(!start || start.id!==event.pointerId)return;
          const dx=event.clientX-start.x,dy=event.clientY-start.y;
          if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.25)turn(dx<0?1:-1);
          else if(Math.abs(dx)<10&&Math.abs(dy)<10&&start.direction)turn(start.direction);
        }}
      >
        <style>{`
          .story-book {--paper:var(--brand-paper);--edge:clamp(55px,6vw,96px);width:min(1060px,100%);border-radius:12px 12px 10px 10px;padding:8px;background:var(--brand-leather);overflow:visible;}
          .journal-content{position:relative;display:flex;min-width:0;min-height:0;flex:1;flex-direction:column;background:var(--paper);border-radius:5px;}
          .journal-pages{position:relative;flex:1;min-height:0;perspective:1450px;perspective-origin:50% 46%;isolation:isolate;}
          .journal-sheet{position:absolute;top:0;bottom:0;width:50%;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;background:var(--paper);padding:clamp(15px,3vw,40px);overflow:hidden;}
          .journal-sheet.left{left:0;padding-left:var(--edge);background:linear-gradient(90deg,#c6a77c24,transparent 7%,transparent 88%,#b4956d42 97%,#79573450),var(--paper);border-radius:5px 0 0 5px;}
          .journal-sheet[data-page-turn]{cursor:pointer;}
          .journal-sheet.right{left:50%;padding-right:var(--edge);background:linear-gradient(90deg,#79573450,#b4956d35 3%,transparent 12%,transparent 94%,#c6a77c24),var(--paper);border-radius:0 5px 5px 0;}
          .journal-page-content{min-width:0;flex:1;display:flex;flex-direction:column;justify-content:center;overflow:auto;scrollbar-width:thin;}
          .journal-gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;align-content:center;}
          .journal-content .story-photo-wrap{margin:0;}
          .journal-content .story-photo{border:0;box-shadow:none;border-radius:0;background:transparent;}
          .journal-content .story-photo img.is-contain{max-height:clamp(130px,51vh,410px);background:transparent;object-fit:contain;}
          .journal-content .story-photo img.is-compact{height:clamp(65px,18vh,150px);}
          .journal-content .story-title{font-family:var(--brand-font-display);font-weight:500;font-size:clamp(1.35rem,3vw,2.45rem);}
          .journal-content .story-sub,.journal-content .story-body,.journal-content .story-caption,.journal-content .story-link{font-family:var(--brand-font-body);font-style:normal;}
          .journal-content .story-sub{font-size:15px;font-weight:500;}
          .journal-binding{position:absolute;left:50%;top:0;bottom:0;width:16px;transform:translateX(-50%);background:linear-gradient(90deg,transparent,#6b492636,transparent);pointer-events:none;z-index:2;}
          .soft-leaf{position:absolute;left:50%;top:0;z-index:4;transform-style:preserve-3d;pointer-events:none;}
          .soft-strip{position:absolute;top:0;left:0;transform-origin:left center;transform-style:preserve-3d;will-change:transform;}
          .soft-face{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:var(--paper);}
          .soft-face.back{transform:rotateY(180deg);}
          .soft-face .journal-sheet{bottom:auto;border-radius:0;}
          .soft-face i{position:absolute;inset:0;background:#5d3c1e;opacity:var(--fold,.08);pointer-events:none;}
          .journal-page-edge{position:absolute;top:0;bottom:0;width:var(--edge);z-index:5;border:0;background:transparent;cursor:pointer;padding:0;}
          .journal-page-edge.next{right:0;background:linear-gradient(270deg,#a8814f10,transparent);}
          .journal-page-edge.prev{left:0;background:linear-gradient(90deg,#a8814f10,transparent);}
          .journal-page-edge:disabled{visibility:hidden;}
          .journal-page-edge:focus-visible{outline:2px solid #90653b;outline-offset:-5px;}
          .journal-curl{position:absolute;top:0;right:0;width:32px;height:32px;transition:width .35s,height .35s;filter:drop-shadow(-3px 4px 3px #6b472548);}
          .journal-curl::before{content:"";position:absolute;inset:0;clip-path:polygon(100% 0,100% 100%,0 0);background:linear-gradient(140deg,#b79870,#f5e5c7 48%,#fff8e8 68%,#d5b98f);}
          .journal-page-edge.prev .journal-curl{left:0;right:auto;transform:scaleX(-1);}
          .journal-page-edge:hover .journal-curl,.journal-page-edge:focus-visible .journal-curl,.journal-pages:has(>.journal-sheet.left[data-page-turn]:hover) .prev .journal-curl,.journal-pages:has(>.journal-sheet.right[data-page-turn]:hover) .next .journal-curl{width:100%;height:82px;}
          .journal-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 22px;border-top:1px solid #d9c4a4;background:var(--paper);border-radius:0 0 5px 5px;}
          .journal-counter{font:500 12px/1.4 var(--brand-font-body);letter-spacing:.09em;color:#80664b;font-variant-numeric:tabular-nums;}
          .work-journal-project{display:flex;flex-direction:column;gap:12px;min-height:0;width:100%;}
          .work-journal-art{position:relative;display:block;aspect-ratio:16/10;max-height:38vh;min-height:80px;overflow:hidden;border-radius:0;background:transparent;}
          .work-journal-art>div{border-radius:0!important;background:transparent!important;}.work-journal-art video{border-radius:0!important;object-fit:contain!important;}.work-journal-art>img{width:100%;height:100%;object-fit:contain;}
          .work-journal-title{display:flex;align-items:baseline;justify-content:space-between;gap:8px;color:var(--brand-paper-ink);text-decoration:none;}
          .work-journal-title:hover{text-decoration:underline;text-underline-offset:4px;}
          .work-journal-project .story-body{margin:0;font-size:13px;line-height:1.5;}.work-journal-tags{display:flex;flex-wrap:wrap;gap:5px 9px;}.work-journal-tags span{font-size:10px;line-height:1.35;color:var(--brand-paper-muted);}.work-journal-tags span::before{content:"#";margin-right:1px;opacity:.65;}
          .work-journal-project .story-title{font-size:clamp(1.15rem,2.4vw,2rem);}
          @media(max-width:640px){.work-journal-project{gap:8px}.work-journal-project .story-title{font-size:1rem}.work-journal-project .story-body{font-size:11px}.work-journal-art{aspect-ratio:4/3;max-height:28vh;}}
          @media(max-width:640px){.story-book{--edge:44px;padding:5px;}.journal-sheet{padding:10px;}.journal-sheet.left{padding-left:var(--edge);}.journal-sheet.right{padding-right:var(--edge);}.journal-content .story-body{font-size:12px;line-height:1.45;}.journal-content .story-title{font-size:1.3rem;}.journal-content .story-sub{font-size:12px;}.journal-gallery{grid-template-columns:1fr;gap:5px;}.journal-content .story-photo img.is-compact{height:65px;}.journal-content .story-photo img.is-contain{max-height:42vh;}}
          @media(prefers-reduced-motion:reduce){.journal-curl{transition:none;}}
        `}</style>
        <div className="journal-content">
          <div className="journal-pages" ref={pages}>
            <div className="journal-sheet left" data-page-turn={index>0&&!flip?-1:undefined} inert={!!flip}><div className="journal-page-content"><BookPage work={work} turning={!!flip} side="left" index={flip&&flip.direction<0?flip.to:index}/></div></div>
            <div className="journal-sheet right" data-page-turn={index<PAGE_COUNT-1&&!flip?1:undefined} inert={!!flip}><div className="journal-page-content"><BookPage work={work} turning={!!flip} side="right" index={flip&&flip.direction>0?flip.to:index}/></div></div>
            <div className="journal-binding" aria-hidden="true"/>
            {flip&&<SoftLeaf key={flip.from+":"+flip.to} {...flip} width={size.width} height={size.height} done={finishTurn} work={work}/>}
            <button type="button" className="journal-page-edge prev" aria-label="Previous page" disabled={index===0||!!flip} onClick={()=>turn(-1)}><span className="journal-curl" aria-hidden="true"/></button>
            <button type="button" className="journal-page-edge next" aria-label="Next page" disabled={index===PAGE_COUNT-1||!!flip} onClick={()=>turn(1)}><span className="journal-curl" aria-hidden="true"/></button>
          </div>
          <footer className="journal-footer"><span className="journal-counter" aria-live="polite">{String(index+1).padStart(2,"0")} / {String(PAGE_COUNT).padStart(2,"0")}</span><div className="flex flex-wrap items-center gap-x-4 gap-y-1">{work?<><button className="story-link" disabled={index===0||!!flip} onClick={()=>turn(-1)}>Previous</button><button className="story-link" disabled={index===PAGE_COUNT-1||!!flip} onClick={()=>turn(1)}>Next</button><a className="story-link" href="/portfolio" target="_blank" rel="noopener noreferrer">All projects ↗</a></>:<><a className="story-link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a><a className="story-link" href={RESUME_URL} target="_blank" rel="noopener noreferrer">Resume</a></>}</div></footer>
        </div>
      </div>
    </div>
  );
}
