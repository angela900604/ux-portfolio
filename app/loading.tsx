import { HaphyMark } from "./components/HaphyMark";
export default function Loading(){
  return <div className="brand-editorial grid min-h-[55dvh] place-items-center" role="status" aria-label="Loading">
    <HaphyMark className="brand-mark-breathe"/>
  </div>;
}
