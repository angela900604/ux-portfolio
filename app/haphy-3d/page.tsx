"use client";

import dynamic from "next/dynamic";

const Preview = dynamic(() => import("./preview"), {
  ssr: false,
  loading: () => (
    <p className="grid h-dvh place-items-center text-sm text-zinc-400">Opening the room…</p>
  ),
});

export default function Haphy3dPage() {
  return <Preview />;
}
