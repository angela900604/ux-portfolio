"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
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

const PAGE_COUNT = 4;

function playPaper() {
  const ctx = new AudioContext();
  const frames = Math.floor(ctx.sampleRate * 0.16);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    const env = Math.exp(-i / (frames * 0.28));
    data[i] = (Math.random() * 2 - 1) * env * (i % 5 === 0 ? 0.9 : 0.2);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.value = 0.08;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  void ctx.resume();
  source.start();
  source.onended = () => {
    void ctx.close();
  };
}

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

function Page({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="grid gap-5 sm:grid-cols-[minmax(0,0.82fr)_minmax(0,1.1fr)] sm:items-center sm:gap-8">
        <Photo
          src={PROFILE_SRC}
          alt="Angela Yang — profile photo"
          contain
        />
        <div>
          <h2 className="story-title">Hello, I&apos;m Angela.</h2>
          <p className="story-sub">Product &amp; Brand Designer</p>
          <p className="mt-2 text-[13px] tracking-[0.14em] text-[#8a6844]">VANCOUVER, CANADA</p>
          <p className="story-body">
            Based in Vancouver, I design digital products and brands that connect people, creativity, and everyday life.
          </p>
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="grid gap-4">
        <div>
          <h2 className="story-title">Designing with curiosity.</h2>
          <p className="story-body">
            I love understanding people, asking questions, and turning insights into meaningful experiences.
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-[#6d513c]">
            User research, focus groups, interviews, usability testing, and working with engineers and product managers.
          </p>
        </div>
        <Photo
          src={RESEARCH_SRC}
          alt="Collage: Angela facilitating user research—in group sessions, one-on-one interviews, and conversations with participants across ages and contexts."
          contain
        />
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className="grid gap-4">
        <div>
          <h2 className="story-title">Life with Haphy.</h2>
          <p className="story-body">
            Haphy Living is my little corner of creativity, inspired by my bunny and a love for thoughtful everyday objects.
          </p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
            <a className="story-link" href={HAPHY_LIVING_SHOP_URL} target="_blank" rel="noreferrer">
              Shop
            </a>
            <a className="story-link" href={HAPHY_LIVING_SHOP_INSTAGRAM_URL} target="_blank" rel="noreferrer">
              Instagram
            </a>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {HAPHY_LIVING_PRODUCT_IMAGES.map((item) => (
            <Photo
              key={item.src}
              src={item.src}
              alt={item.alt}
              caption={
                item.src.includes("pins")
                  ? "Enamel pins"
                  : item.src.includes("cafe")
                    ? "Canvas tote"
                    : item.src.includes("postcard")
                      ? "Postcards"
                      : "Christmas"
              }
            />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-4">
      <div>
        <h2 className="story-title">Collecting little moments.</h2>
        <p className="story-body">
          Finding inspiration in new places, different cultures, and the beauty of everyday life.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {TRAVEL.map((item) => (
          <Photo
            key={item.src}
            src={item.src}
            alt={item.alt}
            caption={
              item.src.includes("hong-kong")
                ? "Hong Kong"
                : item.src.includes("budapest")
                  ? "Budapest"
                  : item.src.includes("hallstatt")
                    ? "Hallstatt"
                    : "San Francisco"
            }
            compact
          />
        ))}
      </div>
    </div>
  );
}

export function AngelasStorybook({
  soundOn,
  onClose,
}: {
  soundOn: boolean;
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [flip,setFlip]=useState<{from:number;to:number;direction:number}|null>(null);
  const flipping=useRef(false);
  const book = useRef<HTMLDivElement>(null);
  const swipe = useRef<{x:number;y:number;id:number}|null>(null);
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
    if(reduced){setIndex(next);return;}
    flipping.current=true;
    setFlip({from:index,to:next,direction});
    if(sound.current)playPaper();
  }
  function finishTurn(){
    if(!flip)return;
    setIndex(flip.to);setFlip(null);flipping.current=false;
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        turn(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        turn(-1);
      } else if (event.key === "Tab" && book.current) {
        const items = [...book.current.querySelectorAll<HTMLElement>("button, a")].filter(
          (item) => !item.hasAttribute("disabled"),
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
    <div className="absolute inset-0 z-30 grid place-items-center bg-[#1a100c]/28 p-3 sm:p-6 cursor-pointer"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div
        ref={book}
        role="dialog"
        aria-modal="true"
        aria-label="About Angela — photo journal"
        tabIndex={-1}
        className="story-book relative select-none cursor-auto"
        style={{touchAction:"pan-y"}}
        onPointerDown={(event) => {
          if(event.button !== 0 || (event.target as HTMLElement).closest("button,a")) return;
          swipe.current={x:event.clientX,y:event.clientY,id:event.pointerId};
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerCancel={()=>{swipe.current=null;}}
        onPointerUp={(event)=>{
          const start=swipe.current;swipe.current=null;
          if(!start || start.id!==event.pointerId)return;
          const dx=event.clientX-start.x,dy=event.clientY-start.y;
          if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.25)turn(dx<0?1:-1);
        }}
      >
        <div className="story-spine" aria-hidden="true" />
        <style>{`
          .story-book { --paper:#f3e6d0; --edge:clamp(64px,8vw,100px); }
          .journal-content { position:relative; display:flex; min-width:0; min-height:0; flex:1; flex-direction:column; }
          .journal-pages { position:relative; flex:1; min-height:0; perspective:1700px; isolation:isolate; }
          .journal-sheet { position:absolute; inset:0; display:flex; flex-direction:column; min-height:0; padding:25px var(--edge); background:radial-gradient(ellipse at 92% 12%,#fff8e847,transparent 52%),linear-gradient(90deg,#9d74451c 0%,transparent 4%,transparent 96%,#d6bd902d),var(--paper); }
          .journal-scroll { flex:1; min-height:0; overflow:auto; scrollbar-width:thin; }
          .journal-scroll > div { min-height:100%; display:flex; flex-direction:column; justify-content:center; }
          .journal-leaf { position:absolute; inset:0; z-index:4; transform-origin:left center; transform-style:preserve-3d; pointer-events:none; will-change:transform; }
          .journal-leaf .journal-sheet { backface-visibility:hidden; -webkit-backface-visibility:hidden; box-shadow:6px 4px 18px #50321d35; }
          .journal-leaf-back { position:absolute;inset:0;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(90deg,#f4e8d3 0%,#e8d5b5 85%,#b89a6e 100%);box-shadow:4px 0 20px #40240c30; }
          .journal-page-edge { position:absolute; top:0; bottom:0; width:var(--edge); z-index:5; border:0; background:transparent; cursor:pointer; padding:0; }
          .journal-page-edge.next { right:0; }
          .journal-page-edge.prev { left:0; }
          .journal-page-edge:disabled { visibility:hidden; }
          .journal-edge-label { position:absolute; bottom:14px; left:3px;right:3px;text-align:center;font:500 12px/1.35 var(--font-sans),Arial,sans-serif;color:#75583e; padding:7px 3px;border-radius:5px;background:#e4d0ad9c;transition:background .2s; }
          .journal-page-edge:hover .journal-edge-label,.journal-page-edge:focus-visible .journal-edge-label { background:#d9bc8d;color:#45301e; }
          .journal-leaf .journal-sheet::after { content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 30%,#8c68482b 82%,#fff8e4 99%);opacity:.25; }
          .journal-page-edge.next { background:linear-gradient(270deg,#a8814f12,transparent 65%); }
          .journal-page-edge.prev { background:linear-gradient(90deg,#a8814f12,transparent 65%); }
          .journal-page-edge:focus-visible { outline:2px solid #90653b; outline-offset:-5px; }
          .journal-curl { position:absolute;top:0;right:0;width:34px;height:34px;transform-origin:top right;transition:width .36s ease,height .36s ease,filter .36s ease;filter:drop-shadow(-3px 4px 3px #6b472548); }
          .journal-curl::before { content:"";position:absolute;inset:0;clip-path:polygon(0 0,100% 100%,0 100%);transform:rotate(180deg);background:linear-gradient(140deg,#c0a27b 0%,#e9d3b0 42%,#fff6df 70%,#e4cba5 100%); }
          .journal-page-edge.prev .journal-curl { left:0;right:auto;transform:scaleX(-1);transform-origin:center; }
          .journal-page-edge:hover .journal-curl,.journal-page-edge:focus-visible .journal-curl { width:min(94px,100%);height:94px;filter:drop-shadow(-5px 6px 4px #6b472570); }
          .journal-footer { display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px var(--edge) 15px;border-top:1px solid #d9c4a4;background:var(--paper); }
          .journal-counter { font:500 12px/1.4 var(--font-sans),Arial,sans-serif;letter-spacing:.09em;color:#80664b;font-variant-numeric:tabular-nums; }
          .journal-content .story-title { font-family:var(--font-serif),Georgia,serif; font-weight:500; }
          .journal-content .story-sub,.journal-content .story-body,.journal-content .story-caption,.journal-content .story-link { font-family:var(--font-sans),Arial,sans-serif;font-style:normal; }
          .journal-content .story-sub { font-size:15px;font-weight:500; }
          .journal-content .story-caption { font-size:12px;line-height:1.4;color:#80664b; }
          .journal-content .story-photo { border:0;box-shadow:none;border-radius:0;background:transparent; }
          .journal-content .story-photo img.is-contain { background:transparent; }
          .journal-content .story-photo-wrap::before { width:26%;height:13px;top:3px;left:37%; }
          @media(max-width:640px){.story-book{--edge:52px;}.journal-sheet{padding:15px var(--edge);}.journal-footer{padding:10px 16px;}.journal-page-edge:hover .journal-curl{height:60px;}.journal-content .story-title{font-size:1.6rem;}.journal-edge-label{font-size:10px;}.journal-scroll>div{justify-content:flex-start;}}
          @media(prefers-reduced-motion:reduce){.journal-curl{transition:none;}}
        `}</style>
        <div className="journal-content">
          <div className="journal-pages">
            <div className="journal-sheet" inert={!!flip}>
              <div className="journal-scroll"><div><Page index={flip&&flip.direction>0?flip.to:index}/></div></div>
            </div>
            {flip && (
              <motion.div key={flip.from+":"+flip.to} className="journal-leaf" aria-hidden="true" inert
                initial={{rotateY:flip.direction>0?0:-180,skewY:0}}
                animate={{rotateY:flip.direction>0?[0,-24,-92,-155,-180]:[-180,-155,-92,-24,0],skewY:[0,1.4,2.1,.8,0]}}
                transition={{duration:1.5,ease:[.42,.04,.24,1]}}
                onAnimationComplete={finishTurn}>
                <div className="journal-sheet"><div className="journal-scroll"><div><Page index={flip.direction>0?flip.from:flip.to}/></div></div></div>
                <div className="journal-leaf-back"/>
              </motion.div>
            )}
            <button type="button" className="journal-page-edge prev" aria-label="Previous page" disabled={index===0||!!flip} onClick={()=>turn(-1)}><span className="journal-curl" aria-hidden="true"/><span className="journal-edge-label">Previous page</span></button>
            <button type="button" className="journal-page-edge next" aria-label="Next page" disabled={index===PAGE_COUNT-1||!!flip} onClick={()=>turn(1)}><span className="journal-curl" aria-hidden="true"/><span className="journal-edge-label">Next page</span></button>
          </div>
          <footer className="journal-footer">
            <span className="journal-counter" aria-live="polite">{String(index+1).padStart(2,"0")} / {String(PAGE_COUNT).padStart(2,"0")}</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <a className="story-link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a className="story-link" href={RESUME_URL} target="_blank" rel="noopener noreferrer">Resume</a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
