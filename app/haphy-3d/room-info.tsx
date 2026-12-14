"use client";

export function RoomInfo({onClose,onPortfolio,closeLabel="Back to Room"}:{onClose:()=>void;onPortfolio?:()=>void;closeLabel?:string}){
  return (
        <div id="haphy-room-info" role="region" aria-label="This room" className="absolute right-4 top-16 z-20 max-h-[calc(100dvh-5.5rem)] w-[min(calc(100vw-2rem),320px)] overflow-y-auto rounded-3xl bg-[#1c140f]/95 p-5 text-sm leading-relaxed text-zinc-200 shadow-2xl cursor-auto">
          <button type="button" className="text-sm text-amber-100/90" onClick={onClose}>
            {closeLabel}
          </button>
          <h2 className="mt-3 font-serif text-2xl text-amber-50">This room</h2>
          <p className="mt-3">
            The photo journal on the bookshelf opens Angela&apos;s Storybook. The presents and blue book fade the room to black before opening the Haphy Living shop or portfolio in a new tab, leaving the room open. Click or tap the rug to guide Haphy. Haphy hops to the selected spot and rests with gentle breathing. Use the speaker button to play or stop the room’s ambient music and crackling fireplace.
          </p>
          <a className="mt-3 inline-block text-amber-200 underline decoration-dotted" href="/portfolio" target="_blank" rel="noopener noreferrer" onClick={event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;if(onPortfolio){event.preventDefault();onPortfolio();}}}>
            Open the portfolio
          </a>
          <a className="mt-3 block text-amber-200 underline decoration-dotted" href="https://youtu.be/VT4uXq-NMxQ" target="_blank" rel="noopener noreferrer">Original music inspiration on YouTube ↗</a>
        </div>
  );
}
