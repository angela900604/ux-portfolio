"use client";

import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { RoomBackdrop, RoomEntry } from "./entry-ui";
import manifest from "../../public/haphy-3d/files/manifest.json";
import { ACESFilmicToneMapping } from "three";
import { ABOUT_BOOK } from "./layout-marks";
import { CameraShot, ChristmasRoom } from "./scene";
import { AngelasStorybook } from "./storybook";
import { RoomInfo } from "./room-info";
import { startRoomMusic } from "./room-music";

const PORTFOLIO_URL = "/portfolio";
const SHOP_URL = "https://www.etsy.com/shop/HaphyLiving";
type Destination = {url:string;label:string};
const WORK_DESTINATION:Destination={url:PORTFOLIO_URL,label:"My Work"};
const SHOP_DESTINATION:Destination={url:SHOP_URL,label:"HaphyLiving"};

const PAN_MIN=-1.65, PAN_MAX=1.40;
function wideShot(mobile: boolean, pan=0): CameraShot {
  return mobile
    ? { position: [0.08+pan, 1.72, 4.05], target: [0.02+pan, 0.62, -0.45], fov: 44 }
    : { position: [0.22, 1.74, 3.55], target: [-0.03, 0.58, -0.18], fov: 39 };
}
const FRAME_SHOT: CameraShot = {
  position: [-0.68, 1.13, 1.65],
  target: [ABOUT_BOOK.position[0], ABOUT_BOOK.position[1]+0.12, ABOUT_BOOK.position[2]],
  fov: 32,
};

type Panel = "about" | "info" | null;
type Phase = "idle" | "zoom" | "work";

class RoomCanvasBoundary extends Component<{children:ReactNode;onFailure:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure();}
  render(){return this.state.failed?null:this.props.children;}
}
function SceneMounted({onReady}:{onReady:()=>void}){
  useEffect(()=>{let second=0;const id=requestAnimationFrame(()=>{second=requestAnimationFrame(onReady);});return ()=>{cancelAnimationFrame(id);cancelAnimationFrame(second);};},[onReady]);
  return null;
}
export default function Preview() {
  const [sceneReady,setSceneReady]=useState(false);
  const [roomFailed,setRoomFailed]=useState(false);
  const [slowRoom,setSlowRoom]=useState(false);
  const {progress}=useProgress();
  useEffect(()=>{if(sceneReady)return;const timer=window.setTimeout(()=>setSlowRoom(true),15000);return()=>window.clearTimeout(timer);},[sceneReady]);
  const [loadHaphy,setLoadHaphy]=useState(false);
  const ready=useMemo(()=>manifest.ready.filter(file=>loadHaphy||file!=="haphy-multiview-v2.glb"),[loadHaphy]);
  const markSceneReady=useRef(()=>setSceneReady(true)).current;
  useEffect(()=>{if(!sceneReady)return;const id=window.setTimeout(()=>setLoadHaphy(true),500);return ()=>window.clearTimeout(id);},[sceneReady]);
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
  const panRef=useRef(0);
  const [pan,setPan]=useState(0);
  const [hasPanned,setHasPanned]=useState(false);
  const drag=useRef<{id:number;x:number;y:number;start:number;active:boolean}|null>(null);
  const suppressClickUntil=useRef(0);
  const canPan=mobile&&sceneReady&&!busy&&!panel&&!portfolioPrompt&&veil===0;
  function movePan(value:number){
    const next=Math.max(PAN_MIN,Math.min(PAN_MAX,value));
    panRef.current=next;setPan(next);setShot(wideShot(true,next));
    setHasPanned(true);
  }
  function startPan(e:ReactPointerEvent<HTMLDivElement>){
    if(!canPan||e.pointerType!=="touch"||!e.isPrimary)return;
    suppressClickUntil.current=0;
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:panRef.current,active:false};
  }
  function trackPan(e:ReactPointerEvent<HTMLDivElement>){
    const d=drag.current;
    if(!d||d.id!==e.pointerId||!canPan)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.active){
      if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.2){drag.current=null;return;}
      if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.1)return;
      d.active=true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    e.stopPropagation();
    movePan(d.start-dx/Math.max(1,e.currentTarget.clientWidth)*1.85);
  }
  function endPan(e:ReactPointerEvent<HTMLDivElement>){
    const d=drag.current;if(!d||d.id!==e.pointerId)return;
    drag.current=null;
    if(d.active){suppressClickUntil.current=performance.now()+450;e.stopPropagation();}
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }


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
    if (phase === "idle" && panel === null) setShot(wideShot(mobile,panRef.current));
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
      setShot(wideShot(mobile,panRef.current));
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


  function backToRoom() {
    clearWorkTimers();
    workPending.current = false;
    setVeil(0);
    setPanel(null);
    setPhase("idle");
    setShot(wideShot(mobile,panRef.current));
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
    setShot(wideShot(mobileRef.current,panRef.current));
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
          border:1px solid var(--brand-line-strong); background:var(--brand-paper-light); color:var(--brand-paper-ink);
          border-radius:var(--brand-radius-pill); padding:9px 17px; min-height:44px;
          white-space:nowrap; width:max-content; flex-shrink:0;
          font-family:var(--brand-font-display);
          font-size:clamp(19px,1.5vw,23px); font-weight:500; line-height:1.05;
          letter-spacing:0.012em; text-decoration:none;
          box-shadow:0 3px 9px #38221124;
          transition:transform 160ms ease,box-shadow 160ms ease,background 160ms ease;
          cursor:pointer;
        }
        .haphy-hotspot {width:26px;height:26px;border:0;border-radius:50%;background:#fff3d9a6;box-shadow:0 0 14px 4px #fff0d466;display:grid;place-items:center;cursor:pointer;padding:0;transition:transform .2s,background .2s; } .haphy-hotspot::after{content:"";width:7px;height:7px;border-radius:50%;background:#fffaf0;box-shadow:0 0 7px #fff;} .haphy-hotspot:hover,.haphy-hotspot:focus-visible{transform:scale(1.15);background:#fff4df;outline:1px solid #fff8e9;outline-offset:3px;} .haphy-hotspot-wrap{position:relative;display:grid;justify-items:center;gap:6px;}.haphy-hotspot-wrap .haphy-object-tooltip{position:absolute;bottom:34px;}
        .haphy-object-tooltip { pointer-events:none; display:inline-flex; align-items:center; gap:6px; white-space:nowrap; background:var(--brand-paper); color:var(--brand-paper-ink); border:1px solid var(--brand-line-strong); border-radius:var(--brand-radius-sm); padding:6px 12px; font:500 17px/1.25 var(--font-serif-display),Georgia,serif; box-shadow:0 3px 14px #25150c26; }
        .haphy-label svg { flex-shrink:0; width:18px; height:18px; }
        .haphy-label:hover,.haphy-label.is-hot {
          transform:translateY(-2px); background:var(--brand-paper-hover); box-shadow:0 4px 12px #38221130;
        }
        .haphy-label:focus-visible { outline:2px solid #e7bf82; outline-offset:3px; }
        .haphy-room-control { color:var(--brand-text); border-color:color-mix(in srgb,var(--brand-accent) 55%,transparent); background:color-mix(in srgb,var(--brand-bg) 76%,transparent); }
        .haphy-room-control:focus { outline:none; }
        .haphy-room-control:focus-visible { outline:2px solid var(--brand-focus); outline-offset:3px; }
        .haphy-room-link { font-family:var(--brand-font-body); font-size:12px; letter-spacing:0.01em; }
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
            var(--brand-paper);
          color: var(--brand-paper-ink);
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
          font-family: var(--brand-font-display);
          font-size: clamp(1.7rem, 3vw, 2.5rem);
          font-weight: 500;
          line-height: 1.05;
          color: var(--brand-paper-ink);
        }
        .story-sub {
          margin-top: 0.45rem;
          font-family: var(--brand-font-display);
          font-style: italic;
          font-size: 1.15rem;
          color: var(--brand-paper-muted);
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
      <RoomBackdrop/>
      <div className={panel === "about" ? "haphy-stage is-reading relative" : "haphy-stage relative"} style={{opacity:sceneReady?1:0,transition:"opacity 450ms ease",touchAction:mobile?"none":undefined}} onPointerDownCapture={startPan} onPointerMoveCapture={trackPan} onPointerUpCapture={endPan} onPointerCancelCapture={endPan} onClickCapture={e=>{if(mobile&&performance.now()<suppressClickUntil.current){e.preventDefault();e.stopPropagation();}}}>
      <RoomCanvasBoundary onFailure={()=>{setRoomFailed(true);setSceneReady(false);}}> 
      <Canvas
        fallback={<div aria-hidden="true"/>}
        frameloop={panel === "about" ? "never" : "always"}
        shadows="soft"
        camera={{ position: [0.22, 1.74, 3.55], fov: 39, near: 0.08, far: 24 }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.17 }}
      >
        <Suspense fallback={null}>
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
        <SceneMounted onReady={markSceneReady}/>
        </Suspense>
      </Canvas>
      </RoomCanvasBoundary>
      </div>

      {canPan && <div className="absolute inset-x-0 bottom-[88px] z-30 flex justify-center px-4 pointer-events-none" style={{paddingBottom:"env(safe-area-inset-bottom)"}}><div className="flex items-center gap-2 rounded-full bg-[#211915]/80 px-2 py-1 text-xs text-[var(--brand-text)] backdrop-blur-sm"><button type="button" aria-label="Look left" disabled={pan<=PAN_MIN+.01} onClick={()=>movePan(pan-.8)} className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full disabled:opacity-30">←</button><div className="flex flex-col items-center gap-1"><span>{hasPanned?"Explore the room":"Swipe to explore"}</span><div className="relative h-0.5 w-16 rounded-full bg-[#f5e9d7]/30" aria-hidden="true"><span className="absolute top-1/2 h-1.5 w-3 rounded-full bg-[#f5e9d7]" style={{left:((pan-PAN_MIN)/(PAN_MAX-PAN_MIN)*100)+"%",transform:"translate(-50%,-50%)"}}/></div></div><button type="button" aria-label="Look right" disabled={pan>=PAN_MAX-.01} onClick={()=>movePan(pan+.8)} className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full disabled:opacity-30">→</button></div></div>}
      {panel !== "about" && <RoomEntry loading={!sceneReady} unavailable={roomFailed||slowRoom} progress={progress} onAbout={beginAbout} onShop={beginShop}/>}
      {panel !== "about" && <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-end gap-2 p-4">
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
          aria-label="About this room" aria-expanded={panel==="info"} aria-controls={panel==="info"?"haphy-room-info":undefined}
          onClick={() => setPanel(panel === "info" ? null : "info")}
        >
          i
        </button>
      </div>}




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
      {panel === "info" && <RoomInfo onClose={backToRoom} onPortfolio={beginWork} /> }
    </div>
  );
}
