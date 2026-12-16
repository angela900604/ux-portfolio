export function RoomBackdrop(){
 return <div className="pointer-events-none absolute inset-0 bg-[#211915]" aria-hidden="true">
 </div>;
}

export function RoomEntry({loading=false,onAbout,onShop}:{loading?:boolean;onAbout?:()=>void;onShop?:()=>void}){
 return <div className="pointer-events-none absolute inset-0 z-30">
   <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#140e0b]/85 via-[#140e0b]/35 to-transparent sm:h-48"/>
   <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#140e0b]/85 via-[#140e0b]/35 to-transparent"/>
   <div className="absolute left-4 top-5 max-w-[calc(100%-7rem)] text-[var(--brand-text)] sm:left-8 sm:top-7">
     <h1 className="m-0 font-medium leading-none tracking-normal" style={{fontFamily:"var(--brand-font-display)",fontSize:"clamp(2.25rem,5vw,3.8rem)"}}>Angela Yang</h1>
     <p className="mt-2 text-xs leading-snug sm:text-sm" style={{fontFamily:"var(--brand-font-body)"}}>Product &amp; Brand Designer — Vancouver</p>
   </div>
   <div className="absolute bottom-5 left-4 flex flex-col items-start gap-2 sm:bottom-8 sm:left-8" style={{paddingBottom:"env(safe-area-inset-bottom)"}}>
     {loading && <p role="status" className="text-xs text-[var(--brand-text)]">Preparing the room…</p>}
     <div className="flex flex-wrap items-center gap-2"><a href="/portfolio" className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--brand-line-strong)] bg-[#30241d]/95 px-4 py-2 text-sm font-semibold text-[var(--brand-text)] shadow-sm transition-colors hover:bg-[#49382d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-focus)]">Skip to portfolio <span aria-hidden="true">↗</span></a>{onAbout&&<button type="button" onClick={onAbout} className="pointer-events-auto rounded-full bg-black/45 px-3 py-2 text-xs text-[#f7e7d0] hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-200">About</button>}{onShop&&<a href="https://www.etsy.com/shop/HaphyLiving" target="_blank" rel="noopener noreferrer" onClick={event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();onShop();}} className="pointer-events-auto rounded-full bg-black/45 px-3 py-2 text-xs text-[#f7e7d0] hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-200">Shop ↗</a>}</div>
   </div>
 </div>;
}

export function RoomLoading(){
 return <div className="relative h-dvh w-full overflow-hidden"><RoomBackdrop/><RoomEntry loading/></div>;
}
