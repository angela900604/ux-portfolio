import { CaseMediaStrip } from "../../_components/CaseMediaStrip";
const social=Array.from({length:17},(_,i)=>({src:`/case-studies/mina/instagram/mina-social-${String(i+1).padStart(2,"0")}.png`,alt:`MINA social campaign creative ${i+1}`}));
export function MinaInstagramGrid(){
 return <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{social.map(item=><CaseMediaStrip key={item.src} media={[item]}/>)}</div>;
}
