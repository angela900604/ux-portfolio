import Image from "next/image";

export function RoomBackdrop(){
 return <div className="pointer-events-none absolute inset-0 bg-[#211915]" aria-hidden="true">
   <Image src="/haphy-3d/room-fallback.png" alt="" fill sizes="100vw" priority className="object-cover object-center" />
 </div>;
}

export function RoomEntry({loading=false}:{loading?:boolean}){
 return <div className="pointer-events-none absolute inset-0 z-30">
   <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#140e0b]/85 via-[#140e0b]/35 to-transparent sm:h-48"/>
   <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#140e0b]/85 via-[#140e0b]/35 to-transparent"/>
   <div className="absolute left-4 top-5 max-w-[calc(100%-7rem)] text-[var(--brand-text)] sm:left-8 sm:top-7">
     <h1 className="m-0 font-medium leading-none tracking-normal" style={{fontFamily:"var(--brand-font-display)",fontSize:"clamp(2.25rem,5vw,3.8rem)"}}>Angela Yang</h1>
     <p className="mt-2 text-xs leading-snug sm:text-sm" style={{fontFamily:"var(--brand-font-body)"}}>Product &amp; Brand Designer — Vancouver</p>
   </div>
   <div className="absolute bottom-5 right-4 flex flex-col items-end gap-2 sm:bottom-8 sm:right-8" style={{paddingBottom:"env(safe-area-inset-bottom)"}}>
     {loading && <p role="status" className="text-xs text-[var(--brand-text)]">Preparing the room…</p>}
     <a href="/portfolio" className="pointer-events-auto inline-flex min-h-[58px] items-center gap-3 rounded-full bg-[var(--brand-paper-light)] px-7 py-4 text-[17px] font-semibold text-[var(--brand-paper-ink)] shadow-lg transition-colors hover:bg-[var(--brand-paper-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-focus)]">Skip to portfolio <span aria-hidden="true">↗</span></a>
   </div>
 </div>;
}

export function RoomLoading(){
 return <div className="relative h-dvh w-full overflow-hidden"><RoomBackdrop/><RoomEntry loading/></div>;
}
