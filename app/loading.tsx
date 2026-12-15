"use client";
import { usePathname } from "next/navigation";
import { RoomLoading } from "./haphy-3d/entry-ui";
import { HaphyMark } from "./components/HaphyMark";
export default function Loading(){
  const pathname=usePathname();
  if(pathname==="/"||pathname==="/haphy-3d")return <RoomLoading/>;
  return <div className="brand-editorial grid min-h-[55dvh] place-items-center" role="status" aria-label="Loading">
    <HaphyMark className="brand-mark-breathe"/>
  </div>;
}
