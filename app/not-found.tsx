import Link from "next/link";
import { HaphyMark } from "./components/HaphyMark";
export default function NotFound(){
  return <main className="brand-editorial grid min-h-dvh place-items-center p-5 text-center">
    <div className="flex flex-col items-center gap-5">
      <HaphyMark className="!h-16 !w-16"/>
      <p className="text-sm text-[var(--brand-muted)]">404</p>
      <h1 className="font-serif text-4xl">Page not found.</h1>
      <Link href="/portfolio" className="brand-button">Back to My Work</Link>
      <Link href="/" className="text-sm text-[var(--brand-muted)] underline underline-offset-4">Back to Room</Link>
    </div>
  </main>;
}
