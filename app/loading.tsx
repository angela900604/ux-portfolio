"use client";
import { usePathname } from "next/navigation";
import { RoomLoading } from "./haphy-3d/entry-ui";
import { HaphyMark } from "./components/HaphyMark";
export default function Loading(){
  const pathname=usePathname();
  if(pathname==="/haphy-3d")return <RoomLoading/>;
  return <div className="portfolio-loading grid min-h-dvh place-items-center bg-zinc-950 text-zinc-100" role="status" aria-label="Loading">
    <HaphyMark className="brand-mark-breathe"/>
  </div>;
}
