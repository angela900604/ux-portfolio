"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { ACESFilmicToneMapping } from "three";
import { ABOUT_BOOK } from "./layout-marks";
import { CameraShot, ChristmasRoom } from "./scene";
import { AngelasStorybook } from "./storybook";
import { startRoomMusic } from "./room-music";

const PORTFOLIO_URL = "/portfolio";
const SHOP_URL = "https://www.etsy.com/shop/HaphyLiving";
type Destination = {url:string;label:string};
const WORK_DESTINATION:Destination={url:PORTFOLIO_URL,label:"My Work"};
const SHOP_DESTINATION:Destination={url:SHOP_URL,label:"Haphy Living"};

function wideShot(mobile: boolean): CameraShot {
  return mobile
    ? { position: [0.08, 1.72, 4.05], target: [0.02, 0.62, -0.45], fov: 44 }
    : { position: [0.22, 1.74, 3.55], target: [-0.03, 0.58, -0.18], fov: 39 };
}
const FRAME_SHOT: CameraShot = {
  position: [-0.68, 1.13, 1.65],
  target: [ABOUT_BOOK.position[0], ABOUT_BOOK.position[1]+0.12, ABOUT_BOOK.position[2]],
  fov: 32,
};

type Panel = "about" | "info" | null;
type Phase = "idle" | "zoom" | "work";

export default function Preview() {
  const [ready, setReady] = useState<string[]>([]);
  const [panel, setPanel] = useState<Panel>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shot, setShot] = useState<CameraShot>(wideShot(false));
  const [soundOn, setSoundOn] = useState(false);
  const musicRef=useRef<ReturnType<typeof startRoomMusic>|null>(null);
  useEffect(()=>()=>{musicRef.current?.stop();musicRef.current=null;},[]);
  const [mobile, setMobile] = useState(false);
  const [reduced, setReduced] = useState(false);
  const journalPosition = useRef<[number,number,number]>(ABOUT_BOOK.position);
  const workTimers = useRef<number[]>([]);
  const workPending = useRef(false);
  const [veil, setVeil] = useState(0);
  const [bookGlow, setBookGlow] = useState(false);
  const [portfolioPrompt, setPortfolioPrompt] = useState<Destination|null>(null);
  const mobileRef = useRef(mobile);
  mobileRef.current = mobile;
  const busy = phase !== "idle";

  useEffect(() => {
    let stop = false;
    const load = () => {
      fetch("/haphy-3d/files/manifest.json")
        .then((response) => {
          if (!response.ok) throw new Error("Room asset manifest unavailable");
          return response.json();
        })
        .then((body: { ready: string[] }) => {
          if (!stop) setReady(body.ready);
        })
        .catch(() => undefined);
    };
    load();
    const timer = window.setInterval(load, 4000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 800px)");
    const sync = () => {
      setReduced(motion.matches);
      setMobile(narrow.matches);
    };
    sync();
    motion.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (phase === "idle" && panel === null) setShot(wideShot(mobile));
  }, [mobile, phase, panel]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || panel === "about") return; // The journal owns Escape while open.
      for (const timer of workTimers.current) window.clearTimeout(timer);
      workTimers.current = [];
      workPending.current = false;
      setVeil(0);
      setBookGlow(false);
      setPortfolioPrompt(null);
      setPanel(null);
      setShot(wideShot(mobile));
      setPhase("idle");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobile, panel]);

  useEffect(
    () => () => {
      for (const timer of workTimers.current) window.clearTimeout(timer);
    },
    [],
  );

  const missing = useMemo(
    () =>
      [
        "haphy-multiview-v2.glb",
        "vintage-wooden-bookshelf.glb",
        "red-brick-fireplace.glb",
        "cream-fabric-armchair.glb",
        "decorated-christmas-tree.glb",
        "round-wooden-coffee-table.glb",
        "vintage-blue-gold-hardcover-book.glb",
        "wooden-window-and-curtains.glb",
      ].filter((file) => !ready.includes(file)),
    [ready],
  );

  function backToRoom() {
    clearWorkTimers();
    workPending.current = false;
    setVeil(0);
    setPanel(null);
    setPhase("idle");
    setShot(wideShot(mobile));
  }

  function clearWorkTimers() {
    for (const timer of workTimers.current) window.clearTimeout(timer);
    workTimers.current = [];
  }

  function restoreRoom() {
    clearWorkTimers();
    workPending.current = false;
    setVeil(0);
    setBookGlow(false);
    setPortfolioPrompt(null);
    setShot(wideShot(mobileRef.current));
    setPhase("idle");
  }

  function journalShot():CameraShot {
    const [x,y,z]=journalPosition.current;
    return {...FRAME_SHOT,position:[x+.78,y+.32,z+1.12],target:[x,y+.12,z]};
  }
  function openNow() {
    setPhase("idle");
    setShot(journalShot());
    setPanel("about");
  }

  function beginAbout() {
    if (busy || panel === "about" || portfolioPrompt || workPending.current) return;
    // Match the 700ms external-entry black fade, but reveal the journal in place.
    // Keep the existing audio controller alive across the transition.
    if (reduced) { openNow(); return; }
    clearWorkTimers();
    workPending.current = true;
    setPanel(null);
    setPhase("zoom");
    setShot(journalShot());
    setVeil(1);
    workTimers.current.push(window.setTimeout(() => {
      setPanel("about");
      // Let the journal mount behind the fully opaque veil before revealing it.
      workTimers.current.push(window.setTimeout(() => {
        setVeil(0);
        workTimers.current.push(window.setTimeout(() => {
          workPending.current = false;
          setPhase("idle");
        }, 720));
      }, 60));
    }, 780));
  }

  function beginExternal(destination:Destination) {
    if (busy || panel === "about" || portfolioPrompt || workPending.current) return;
    workPending.current = true;
    clearWorkTimers();
    setPanel(null);
    setPhase("work");
    setVeil(1);
    // The fade must complete before opening the new browsing context.
    // If a browser rejects delayed popups, offer a real, destination-specific link.
    workTimers.current.push(window.setTimeout(() => {
      let opened = false;
      try {
        const next = window.open("about:blank", "_blank");
        if (next && !next.closed) {
          next.opener = null;
          next.location.replace(new URL(destination.url, window.location.href).href);
          opened = true;
        }
      } catch { /* The fallback remains accessible if popup creation is blocked. */ }
      if (!opened) {
        setPortfolioPrompt(destination);
        return;
      }
      workTimers.current.push(window.setTimeout(restoreRoom, 220));
    }, reduced ? 0 : 780));
  }

  function beginWork(){beginExternal(WORK_DESTINATION);}
  function beginShop(){beginExternal(SHOP_DESTINATION);}

  function toggleSound() {
    if(musicRef.current){musicRef.current.stop();musicRef.current=null;setSoundOn(false);return;}
    try {
      const music=startRoomMusic();
      musicRef.current=music;
      setSoundOn(true);
      void music.ready.catch(()=>{if(musicRef.current===music){music.stop();musicRef.current=null;setSoundOn(false);}});
    } catch {setSoundOn(false);}
  }

  return (
    <div className="relative h-dvh w-screen">
      <style>{`
        .haphy-label {
          display:inline-flex; align-items:center; justify-content:center; gap:8px;
          border:1px solid #906d4f; background:#fff1dc; color:#563d2c;
          border-radius:999px; padding:9px 17px; min-height:44px;
          white-space:nowrap; width:max-content; flex-shrink:0;
          font-family:var(--font-serif-display), Georgia, serif;
          font-size:clamp(19px,1.5vw,23px); font-weight:500; line-height:1.05;
          letter-spacing:0.012em; text-decoration:none;
          box-shadow:0 3px 9px #38221124;
          transition:transform 160ms ease,box-shadow 160ms ease,background 160ms ease;
          cursor:pointer;
        }
        .haphy-hotspot {width:26px;height:26px;border:0;border-radius:50%;background:#fff3d9a6;box-shadow:0 0 14px 4px #fff0d466;display:grid;place-items:center;cursor:pointer;padding:0;transition:transform .2s,background .2s; } .haphy-hotspot::after{content:"";width:7px;height:7px;border-radius:50%;background:#fffaf0;box-shadow:0 0 7px #fff;} .haphy-hotspot:hover,.haphy-hotspot:focus-visible{transform:scale(1.15);background:#fff4df;outline:1px solid #fff8e9;outline-offset:3px;} .haphy-hotspot-wrap{position:relative;display:grid;justify-items:center;gap:6px;}.haphy-hotspot-wrap .haphy-object-tooltip{position:absolute;bottom:34px;}
        .haphy-object-tooltip { pointer-events:none; display:inline-flex; align-items:center; gap:6px; white-space:nowrap; background:#f8ecd8; color:#503a2d; border:1px solid #b49a7d; border-radius:8px; padding:6px 12px; font:500 17px/1.25 var(--font-serif-display),Georgia,serif; box-shadow:0 3px 14px #25150c26; }
        .haphy-label svg { flex-shrink:0; width:18px; height:18px; }
        .haphy-label:hover,.haphy-label.is-hot {
          transform:translateY(-2px); background:#fff8e9; box-shadow:0 4px 12px #38221130;
        }
        .haphy-label:focus-visible { outline:2px solid #e7bf82; outline-offset:3px; }
        .haphy-room-control { color:#fae8cb; border-color:#f4d6a270; background:#2b1a10a6; }
        .haphy-room-control:focus { outline:none; }
        .haphy-room-control:focus-visible { outline:2px solid #efcb8c; outline-offset:3px; }
        .haphy-room-link { font-family:var(--font-sans),sans-serif; font-size:12px; letter-spacing:0.01em; }
        @media(prefers-reduced-motion:reduce){.haphy-label{transition:none;}}
        .haphy-stage {
          height: 100%;
          transition: filter 0.9s ease;
        }
        .haphy-stage.is-reading {
          filter: blur(3px) brightness(0.78);
        }
        .story-book {
          display: flex;
          width: min(920px, 100%);
          height: min(640px, calc(100dvh - 2rem));
          overflow: hidden;
          border-radius: 2px 14px 14px 2px;
          background:
            radial-gradient(ellipse at 18% 0%, rgba(255, 252, 245, 0.7), transparent 42%),
            radial-gradient(ellipse at 90% 100%, rgba(150, 104, 58, 0.08), transparent 46%),
            repeating-linear-gradient(0deg, #73522b04 0px, #73522b04 1px, transparent 1px, transparent 5px),
            #f3e6d0;
          color: #3c2a1e;
          box-shadow:
            0 24px 60px rgba(28, 14, 8, 0.45),
            inset 0 0 0 1px rgba(196, 163, 106, 0.45);
          outline: none;
        }
        .story-page-turn {display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 15px;border:1px solid #a98450;border-radius:8px;background:#f8ecd6;color:#553820;font-weight:600;font-size:13px;cursor:pointer;box-shadow:0 2px 0 #d2b68b;}
        .story-page-turn:hover:not(:disabled){background:#f0dcb9;}
        .story-page-turn:focus-visible{outline:2px solid #90653b;outline-offset:3px;}
        .story-page-turn:disabled{opacity:.36;cursor:default;}
        .story-page-turn.next{background:#795234;color:#fff8e9;}
        .story-page-turn.next:hover:not(:disabled){background:#654127;}
        .story-spine {
          width: 18px;
          flex: none;
          background: linear-gradient(90deg, #2c1a12 0%, #6a4632 46%, #3d291e 100%);
          box-shadow: inset -6px 0 10px rgba(0, 0, 0, 0.28);
        }
        .story-title {
          font-family: var(--font-serif), "Iowan Old Style", serif;
          font-size: clamp(1.7rem, 3vw, 2.5rem);
          font-weight: 500;
          line-height: 1.05;
          color: #3a2618;
        }
        .story-sub {
          margin-top: 0.45rem;
          font-family: var(--font-serif), "Iowan Old Style", serif;
          font-style: italic;
          font-size: 1.15rem;
          color: #6d513c;
        }
        .story-body {
          margin-top: 0.8rem;
          max-width: 38rem;
          font-size: 0.95rem;
          line-height: 1.55;
          color: #4a3426;
        }
        .story-photo-wrap { position: relative; padding-top: 9px; }
        .story-photo-wrap::before { content: ""; position: absolute; z-index: 1; top: 2px; left: 34%; width: 32%; height: 18px; background: #d2b485a6; transform: rotate(-6deg); box-shadow: 0 1px 3px #593a1720; pointer-events: none; }
        .story-photo-wrap:nth-child(even)::before { transform: rotate(5deg); }
        .story-photo {
          overflow: hidden;
          border: 8px solid #f7f1e4;
          border-bottom-width: 14px;
          border-radius: 2px;
          background: #efe4d2;
          box-shadow: 0 8px 16px rgba(70, 42, 18, 0.16), 0 0 0 1px rgba(168, 124, 72, 0.35);
        }
        .story-photo img {
          display: block;
          width: 100%;
          height: 180px;
          object-fit: cover;
        }
        .story-photo img.is-compact {
          height: 132px;
        }
        .story-photo img.is-contain {
          height: auto;
          max-height: 240px;
          object-fit: contain;
          background: #efe4d2;
        }
        .story-caption {
          margin-top: 0.35rem;
          font-family: "Snell Roundhand", "Segoe Script", "Apple Chancery", cursive;
          font-size: 0.95rem;
          color: #7a5a3c;
        }
        .story-nav, .story-link {
          border: 0;
          background: transparent;
          padding: 0;
          color: #6a4a32;
          font: 500 12px/1.2 Inter, sans-serif;
          text-decoration: underline;
          text-decoration-style: dotted;
          text-underline-offset: 3px;
          cursor: pointer;
        }
        .story-nav:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .story-nav:focus-visible, .story-link:focus-visible, .story-dot:focus-visible {
          outline: 2px solid #c4a36a;
          outline-offset: 3px;
        }
        .story-dot {
          width: 7px;
          height: 7px;
          border-radius: 999px;
          border: 1px solid #a48458;
          background: transparent;
          padding: 0;
          cursor: pointer;
        }
        .story-dot.is-on {
          background: #8a6844;
        }
        @media (max-width: 800px) {
          .story-book { height: calc(100dvh - 1.25rem); }
          .story-photo img.is-contain { max-height: 190px; }
          .story-photo img.is-compact { height: 96px; }
        }
      `}</style>
      <div className={panel === "about" ? "haphy-stage is-reading" : "haphy-stage"}>
      <Canvas
        frameloop={panel === "about" ? "never" : "always"}
        shadows="soft"
        camera={{ position: [0.22, 1.74, 3.55], fov: 39, near: 0.08, far: 24 }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.17 }}
      >
        <ChristmasRoom
          ready={ready}
          shot={shot}
          reduced={reduced}
          mobile={mobile}
          onFrame={beginAbout}
          onJournalPosition={position=>{journalPosition.current=position;}}
          onBook={beginWork}
          onShop={beginShop}
          showLabels={!busy && !panel && veil === 0 && !portfolioPrompt}
          allowHaphyMove={!busy && !panel && veil === 0 && !portfolioPrompt}
          emphasizeBook={bookGlow}
        />
      </Canvas>
      </div>

      {panel !== "about" && <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-end gap-2 p-4">
        <button
          type="button"
          className="haphy-room-control pointer-events-auto grid h-10 w-10 place-items-center rounded-full border text-sm"
          aria-pressed={soundOn}
          aria-label={soundOn ? "Pause room music" : "Play room music"}
          onClick={toggleSound}
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/>{soundOn ? <><path d="M16 8a6 6 0 0 1 0 8"/><path d="M19 5a10 10 0 0 1 0 14"/></> : <path d="m16 9 5 6m0-6-5 6"/>}</svg>
        </button>
        <button
          type="button"
          className="haphy-room-control pointer-events-auto grid h-10 w-10 place-items-center rounded-full border text-sm"
          aria-label="About this room"
          onClick={() => setPanel(panel === "info" ? null : "info")}
        >
          i
        </button>
      </div>}

      {panel !== "about" && (
      <div className="absolute bottom-4 left-4 flex items-center gap-3">
        <button type="button" className="haphy-room-link rounded-full bg-black/45 px-3 py-2 text-xs text-[#f7e7d0] hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-200" onClick={beginAbout}>
          About
        </button>
        <a className="haphy-room-link rounded-full bg-black/45 px-3 py-2 text-xs text-[#f7e7d0] hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-200" href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" onClick={event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();beginWork();}}>
          Skip to portfolio
        </a>
        <a className="haphy-room-link rounded-full bg-black/45 px-3 py-2 text-xs text-[#f7e7d0] hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-200" href={SHOP_URL} target="_blank" rel="noopener noreferrer" onClick={event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();beginShop();}}>Shop ↗</a>
      </div>
      )}

      {missing.length > 0 && (
        <p className="absolute bottom-4 right-4 max-w-xs rounded-xl bg-black/55 px-3 py-2 text-xs text-zinc-300">
          Still waiting on {missing.length} model{missing.length === 1 ? "" : "s"}. The room fills in as each file downloads.
        </p>
      )}

      <div
        className="absolute inset-0 z-40 bg-black transition-opacity duration-700 ease-in-out motion-reduce:transition-none"
        style={{ opacity: portfolioPrompt ? 1 : veil, pointerEvents: veil > 0 || portfolioPrompt ? "auto" : "none" }}
        aria-hidden={veil === 0 && !portfolioPrompt}
      />
      {portfolioPrompt && (
        <div className="absolute inset-0 z-50 grid place-items-center px-6 text-center">
          <div className="max-w-sm space-y-4">
            <p className="text-sm text-[#f6efe4]">Open {portfolioPrompt.label} in a new tab.</p>
            <a
              className="haphy-label"
              href={portfolioPrompt.url} target="_blank" rel="noopener noreferrer"
              onClick={() => window.setTimeout(restoreRoom, 220)}
            >
              Open {portfolioPrompt.label}
            </a>
            <button type="button" className="block mx-auto text-sm text-[#f6efe4] underline" onClick={restoreRoom}>Back to room</button>
          </div>
        </div>
      )}

      {panel === "about" && <AngelasStorybook soundOn={soundOn} onToggleSound={toggleSound} onPageSound={()=>musicRef.current?.playPage()} onClose={backToRoom} />}
      {panel === "info" && (
        <div className="absolute right-4 top-16 w-[min(92vw,320px)] rounded-3xl bg-[#1c140f]/92 p-5 text-sm leading-relaxed text-zinc-200 shadow-2xl">
          <button type="button" className="text-sm text-amber-100/90" onClick={backToRoom}>
            Back to Room
          </button>
          <h2 className="mt-3 font-serif text-2xl text-amber-50">This room</h2>
          <p className="mt-3">
            The photo journal on the bookshelf opens Angela&apos;s Storybook. The presents and blue book fade the room to black before opening the Haphy Living shop or portfolio in a new tab, leaving the room open. Click or tap the rug to guide Haphy. Haphy hops to the selected spot and rests with gentle breathing. Use the speaker button to play or stop the room’s ambient music and crackling fireplace.
          </p>
          <a className="mt-3 inline-block text-amber-200 underline decoration-dotted" href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" onClick={event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();beginWork();}}>
            Open the portfolio
          </a>
          <a className="mt-3 block text-amber-200 underline decoration-dotted" href="https://youtu.be/VT4uXq-NMxQ" target="_blank" rel="noopener noreferrer">Original music inspiration on YouTube ↗</a>
        </div>
      )}
    </div>
  );
}
