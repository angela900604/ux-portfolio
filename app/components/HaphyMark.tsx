export function HaphyMark({className=""}:{className?:string}){
  return <svg viewBox="0 0 100 100" className={`brand-mark ${className}`} aria-hidden="true" fill="none">
    <ellipse cx="50" cy="70" rx="24" ry="21" fill="#9295a2"/>
    <ellipse cx="50" cy="40" rx="23" ry="25" fill="#9295a2"/>
    <ellipse cx="25" cy="45" rx="9" ry="25" transform="rotate(18 25 45)" fill="#9295a2"/>
    <ellipse cx="75" cy="45" rx="9" ry="25" transform="rotate(-18 75 45)" fill="#9295a2"/>
    <ellipse cx="25" cy="47" rx="4" ry="17" transform="rotate(18 25 47)" fill="#bea08c"/>
    <ellipse cx="75" cy="47" rx="4" ry="17" transform="rotate(-18 75 47)" fill="#bea08c"/>
    <ellipse cx="50" cy="37" rx="9" ry="22" fill="#f5e9d7"/>
    <ellipse cx="50" cy="49" rx="17" ry="12" fill="#f5e9d7"/>
    <ellipse cx="50" cy="72" rx="13" ry="17" fill="#f5e9d7"/>
    <ellipse cx="38" cy="86" rx="9" ry="6" fill="#f5e9d7"/>
    <ellipse cx="62" cy="86" rx="9" ry="6" fill="#f5e9d7"/>
    <circle cx="37" cy="37" r="3.5" fill="#342922"/>
    <circle cx="63" cy="37" r="3.5" fill="#342922"/>
    <ellipse cx="50" cy="47" rx="4" ry="2.5" fill="#c58f83"/>
  </svg>;
}
