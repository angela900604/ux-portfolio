"use client";

import { Canvas } from "@react-three/fiber";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ACESFilmicToneMapping } from "three";
import { CASE_STUDY_NAV } from "@/app/case-studies/_components/CaseStudyPrevNext";
import { ABOUT_SPOT, HAPHY_HOME, WORK_SPOT, insideRug } from "./layout-marks";
import { CameraShot, ChristmasRoom } from "./scene";

const WIDE: CameraShot = {
  position: [0.15, 2.55, 6.4],
  target: [0, 0.45, -0.7],
};
const FRAME_SHOT: CameraShot = {
  position: [-0.85, 1.28, 1.55],
  target: [-1.72, 1.12, -0.05],
};
const BOOK_SHOT: CameraShot = {
  position: [0.55, 1.05, 2.35],
  target: [1.12, 0.5, 1.08],
};

type Panel = "about" | "work" | "info" | null;
type Phase = "idle" | "hop" | "zoom";

function startCrackle() {
  const ctx = new AudioContext();
  const seconds = 2;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    const noise = Math.random() * 2 - 1;
    data[i] = Math.random() > 0.985 ? noise : noise * 0.03;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = 0.08;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  return () => {
    source.stop();
    void ctx.close();
  };
}

export default function Preview() {
  const [ready, setReady] = useState<string[]>([]);
  const [panel, setPanel] = useState<Panel>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shot, setShot] = useState<CameraShot>(WIDE);
  const [haphyTarget, setHaphyTarget] = useState<{ x: number; z: number } | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stopAudio = useRef<(() => void) | null>(null);
  const intent = useRef<"about" | "work" | "walk" | null>(null);
  const busy = phase !== "idle";

  useEffect(() => {
    let stop = false;
    const load = () => {
      fetch("/haphy-3d/files")
        .then((response) => response.json())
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
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      intent.current = null;
      setPanel(null);
      setPhase("idle");
      setShot(WIDE);
      setHaphyTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => stopAudio.current?.(), []);

  const missing = useMemo(
    () =>
      [
        "vintage-wooden-bookshelf.glb",
        "ornate-golden-picture-frame.glb",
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
    intent.current = null;
    setPanel(null);
    setPhase("idle");
    setShot(WIDE);
    setHaphyTarget(reduced ? null : { ...HAPHY_HOME });
  }

  function openNow(next: "about" | "work") {
    intent.current = null;
    setHaphyTarget(null);
    setPhase("idle");
    setShot(next === "about" ? FRAME_SHOT : BOOK_SHOT);
    setPanel(next);
  }

  function begin(next: "about" | "work") {
    if (busy) return;
    if (reduced) {
      openNow(next);
      return;
    }
    intent.current = next;
    setPanel(null);
    setPhase("hop");
    setHaphyTarget(next === "about" ? { ...ABOUT_SPOT } : { ...WORK_SPOT });
  }

  function onHaphyArrive() {
    const next = intent.current;
    if (next !== "about" && next !== "work") {
      intent.current = null;
      setPhase("idle");
      setHaphyTarget(null);
      return;
    }
    intent.current = null;
    setPhase("zoom");
    setShot(next === "about" ? FRAME_SHOT : BOOK_SHOT);
    window.setTimeout(() => {
      setPanel(next);
      setPhase("idle");
      setHaphyTarget(null);
    }, 1400);
  }

  function toggleSound() {
    if (soundOn) {
      stopAudio.current?.();
      stopAudio.current = null;
      setSoundOn(false);
      return;
    }
    stopAudio.current = startCrackle();
    setSoundOn(true);
  }

  return (
    <div className="relative h-dvh w-screen">
      <style>{`
        .haphy-label {
          border: 1px solid rgba(232, 196, 122, 0.85);
          background: rgba(28, 18, 12, 0.72);
          color: #f6edd8;
          border-radius: 999px;
          padding: 6px 12px;
          font: 500 13px/1 Inter, sans-serif;
          box-shadow: 0 0 18px rgba(232, 196, 122, 0.35);
          cursor: pointer;
        }
        .haphy-label:hover, .haphy-label:focus-visible {
          outline: none;
          box-shadow: 0 0 28px rgba(255, 214, 140, 0.85);
        }
      `}</style>
      <Canvas
        shadows
        camera={{ position: WIDE.position, fov: 38 }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <ChristmasRoom
          ready={ready}
          shot={shot}
          reduced={reduced}
          mobile={mobile}
          haphyTarget={haphyTarget}
          onHaphyArrive={onHaphyArrive}
          onFrame={() => begin("about")}
          onBook={() => begin("work")}
          showLabels={!panel}
          onRug={(point) => {
            if (busy || panel) return;
            if (!insideRug(point.x, point.z)) return;
            intent.current = "walk";
            setPhase("hop");
            setHaphyTarget(point);
          }}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-end gap-2 p-4">
        <button
          type="button"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-black/35 text-sm"
          aria-pressed={soundOn}
          aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          onClick={toggleSound}
        >
          {soundOn ? "♫" : "♪"}
        </button>
        <button
          type="button"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-black/35 text-sm"
          aria-label="About this room"
          onClick={() => setPanel(panel === "info" ? null : "info")}
        >
          i
        </button>
      </div>

      <div className="absolute bottom-4 left-4 flex gap-2">
        <button type="button" className="haphy-label" onClick={() => openNow("about")}>
          Open About
        </button>
        <button type="button" className="haphy-label" onClick={() => openNow("work")}>
          Open Work
        </button>
      </div>

      {missing.length > 0 && (
        <p className="absolute bottom-4 right-4 max-w-xs rounded-xl bg-black/55 px-3 py-2 text-xs text-zinc-300">
          Still waiting on {missing.length} model{missing.length === 1 ? "" : "s"}. The room fills in as each file downloads.
        </p>
      )}

      {panel && (
        <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-[#1c140f]/92 p-6 text-zinc-100 shadow-2xl backdrop-blur-md sm:w-[420px]">
          <button type="button" className="self-start text-sm text-amber-100/90" onClick={backToRoom}>
            Back to Room
          </button>
          {panel === "about" && (
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-zinc-200">
              <h2 className="font-serif text-3xl text-amber-50">About Me</h2>
              <p>
                I&apos;m a product and brand designer in Vancouver. I work on products end to end — and on brands that have to live in the real world: campaigns, print, and trade-show.
              </p>
              <p>
                I run Haphy Living, my own pet-lifestyle brand, where I own identity, products, the shop, and customer care.
              </p>
              <Link href="/about" className="inline-block text-amber-200 underline decoration-dotted">
                Full About page
              </Link>
            </div>
          )}
          {panel === "work" && (
            <div className="mt-6">
              <h2 className="font-serif text-3xl text-amber-50">My Work</h2>
              <ul className="mt-5 space-y-2">
                {CASE_STUDY_NAV.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/case-studies/${item.slug}`}
                      className="block rounded-xl border border-white/10 px-3 py-2 text-sm hover:border-amber-200/40"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {panel === "info" && (
            <div className="mt-6 space-y-3 text-sm leading-relaxed text-zinc-300">
              <h2 className="font-serif text-3xl text-amber-50">This room</h2>
              <p>
                A local 3D preview of the Christmas living room. The picture frame opens About, and the blue book opens the existing case studies. Sound starts only after you turn it on.
              </p>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
