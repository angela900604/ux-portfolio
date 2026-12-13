"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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

const CHAPTERS = [
  { id: "meet", numeral: "01", kicker: "Meet Angela" },
  { id: "design", numeral: "02", kicker: "How I Design" },
  { id: "haphy", numeral: "03", kicker: "My Creative Side" },
  { id: "beyond", numeral: "04", kicker: "Beyond Design" },
];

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
  caption: string;
  contain?: boolean;
  compact?: boolean;
}) {
  return (
    <figure className="story-photo-wrap">
      <div className="story-photo">
        <img src={src} alt={alt} className={contain ? "is-contain" : compact ? "is-compact" : undefined} />
      </div>
      <figcaption className="story-caption">{caption}</figcaption>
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
          caption="Vancouver"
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
          caption="User research"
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
  const [dir, setDir] = useState(1);
  const book = useRef<HTMLDivElement>(null);
  const swipe = useRef<{x:number;y:number;id:number}|null>(null);
  const sound = useRef(soundOn);
  const skipSound = useRef(true);
  sound.current = soundOn;
  const chapter = CHAPTERS[index];

  useEffect(() => {
    const node = book.current;
    const previous = document.activeElement as HTMLElement | null;
    node?.focus();
    return () => previous?.focus();
  }, []);

  useEffect(() => {
    if (skipSound.current) {
      skipSound.current = false;
      return;
    }
    if (sound.current && !reduced) playPaper();
  }, [index, reduced]);

  function turn(direction: number) {
    setDir(direction);
    setIndex((current) => {
      const next = Math.min(CHAPTERS.length - 1, Math.max(0, current + direction));
      if (next === current) return current;
      return next;
    });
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
        aria-labelledby="storybook-title"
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
          .story-book .paper-corner {position:absolute;top:0;width:76px;height:76px;z-index:5;display:flex;align-items:flex-start;justify-content:flex-end;padding:12px;color:#634326;filter:drop-shadow(-2px 3px 4px #56351e55);cursor:pointer;transition:transform .22s,filter .22s;transform-origin:top right;}
          .story-book .paper-corner:before {content:"";position:absolute;inset:0;background:linear-gradient(225deg,#b39265 0%,#e2caa3 27%,#fff5de 49%,#d4b387 51%,#ead5af 100%);clip-path:polygon(0 0,100% 0,100% 100%);border-top-right-radius:12px;z-index:-1;}
          .story-book .paper-corner.prev {left:18px;transform:scaleX(-1);transform-origin:center;}
          .story-book .paper-corner.prev span {transform:scaleX(-1);}
          .story-book .paper-corner.next {right:0;}
          .story-book .paper-corner:hover:not(:disabled){filter:drop-shadow(-4px 5px 5px #56351e77);}
          .story-book .paper-corner.next:hover:not(:disabled){transform:scale(1.10);}
          .story-book .paper-corner.prev:hover:not(:disabled){transform:scale(-1.10,1.10);}
          .story-book .paper-corner:disabled{visibility:hidden;}
          .story-book .paper-corner:focus-visible{outline:2px solid #79512e;}
          @media(max-width:640px){.story-book .paper-corner{width:52px;height:52px;font-size:12px;padding:7px;}.story-book .paper-corner.prev{left:10px;}}
          @media(prefers-reduced-motion:reduce){.story-book .paper-corner{transition:none;}}
        `}</style>
        <button type="button" className="paper-corner prev" aria-label="Previous page" disabled={index===0} onClick={()=>turn(-1)}><span>←</span></button>
        <button type="button" className="paper-corner next" aria-label="Next page" disabled={index===CHAPTERS.length-1} onClick={()=>turn(1)}><span>→</span></button>
        <div className="flex min-h-0 flex-1 flex-col px-5 py-4 sm:px-8 sm:py-6">
          <div className="flex items-baseline justify-between gap-3 border-b border-[#b89a6e]/60 pb-3 pl-8 pr-8 sm:pl-12 sm:pr-12">
            <p id="storybook-title" className="font-serif text-[15px] italic text-[#8a6844]">
              Angela&apos;s Storybook
            </p>
            <p className="text-[11px] tracking-[0.18em] text-[#a48458]">
              {chapter.numeral} / 04
            </p>
          </div>
          <p className="mt-1 text-[11px] tracking-[0.16em] text-[#8a6844]">{chapter.kicker.toUpperCase()}</p>
          <div className="relative mt-4 min-h-0 flex-1 overflow-y-auto overflow-x-hidden" style={{ perspective: 1200 }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={chapter.id}
                className="min-h-full sm:flex sm:flex-col sm:justify-center"
                initial={reduced ? { opacity: 0 } : { opacity: 0, rotateY: dir > 0 ? 24 : -24, x: dir * 28 }}
                animate={{ opacity: 1, rotateY: 0, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, rotateY: dir > 0 ? -20 : 20, x: dir * -20 }}
                transition={{ duration: reduced ? 0.01 : 0.45, ease: [0.22, 0.8, 0.2, 1] }}
                style={{ transformOrigin: dir > 0 ? "left center" : "right center" }}
              >
                <Page index={index} />
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="mt-3 text-center text-xs text-[#795b3d]">Turn the top corners or swipe to flip pages. Click outside the book or press Esc to close.</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#d9c4a4] pt-3">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5 px-1" aria-label={`Chapter ${chapter.numeral} of 04`}>
                {CHAPTERS.map((item, itemIndex) => (
                  <button
                    key={item.id}
                    type="button"
                    className={itemIndex === index ? "story-dot is-on" : "story-dot"}
                    aria-label={item.kicker}
                    aria-current={itemIndex === index ? "true" : undefined}
                    onClick={() => {
                      setDir(itemIndex > index ? 1 : -1);
                      setIndex(itemIndex);
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
              <a className="story-link" href={LINKEDIN_URL} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a className="story-link" href={RESUME_URL} target="_blank" rel="noreferrer">
                Resume
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
