"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import type {CSSProperties,ReactNode} from "react";
import {SiteTopNav} from "@/app/components/SiteTopNav";
import {CaseStudyLeftAside} from "@/app/components/CaseStudyLeftAside";
import {PortfolioTwoColumnShell} from "@/app/components/PortfolioTwoColumnShell";
import {caseStudyPathKey,getCaseStudyAsideMeta} from "@/lib/case-study-aside-meta";
import {CASE_EDITORIAL} from "@/lib/case-editorial-data";
import {CaseMediaStrip} from "./CaseMediaStrip";
export function CaseEditorialShell({children}:{children:ReactNode}){
 const path=usePathname()||"",slug=caseStudyPathKey(path)||"",data=CASE_EDITORIAL[slug];
 if(!data)return <PortfolioTwoColumnShell mainWidth="full" leftAside={<CaseStudyLeftAside/>}>{children}</PortfolioTwoColumnShell>;
 const meta=getCaseStudyAsideMeta(path);
 return <div className="brand-editorial case-editorial" style={{"--project-accent":data.accent} as CSSProperties}>
  <SiteTopNav/>
  <main className="case-editorial-main">
   <header className="case-editorial-header">
    <Link className="case-all-work" href="/portfolio">← All work</Link>
    <div className="case-editorial-kicker">{meta.eyebrowTags?.join(" · ")||meta.eyebrow}</div>
    <h1>{meta.title}</h1>
    <p className="case-overview"><span className="case-overview-label">Overview — </span>{data.overview}</p>
    <dl className="case-editorial-metrics">{data.metrics.map(metric=><div key={metric.label}><dt>{metric.label}</dt><dd className="case-metric-value">{metric.value}</dd><dd className="case-metric-description">{metric.description}</dd></div>)}</dl>
    <CaseMediaStrip media={data.media} priority/>
    <dl className="case-editorial-meta">{meta.items.filter(row=>row.value&&row.label!=="Outcome").map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
    {(meta.textLinks?.length||meta.primaryCta)?<div className="case-editorial-links">
     {meta.textLinks?.map(link=>link.external===false?<Link key={link.href} href={link.href}>{link.label}</Link>:<a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}
     {meta.primaryCta&&<Link href={meta.primaryCta.href}>{meta.primaryCta.label}</Link>}
    </div>:null}
   </header>
   {children}
   <footer className="case-contact"><h2>Contact</h2><div><a href="mailto:angela900604@gmail.com">angela900604@gmail.com</a><a href="https://www.linkedin.com/in/angelayangg/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="/resume/AngelaYang_Resume.pdf" target="_blank" rel="noopener noreferrer">Resume ↗</a></div></footer>
  </main>
 </div>;
}
