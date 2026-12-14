import type { ReactNode } from "react";

export function LiveAppLink({href,children="View on the App Store"}:{href:string;children?:ReactNode}){
  return <a href={href} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-300 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-300">
    {children}<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
  </a>;
}
