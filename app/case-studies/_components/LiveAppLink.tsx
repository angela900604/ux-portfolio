import type { ReactNode } from "react";

export function LiveAppLink({href,children="View on the App Store"}:{href:string;children?:ReactNode}){
  return <a href={href} target="_blank" rel="noopener noreferrer" className="mt-6 brand-button">
    {children}<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
  </a>;
}
