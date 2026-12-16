import Image from "next/image";
import { ImageLightbox } from "@/app/components/ImageLightbox";
const comparisons=[
 {label:"Before · Legacy home",src:"/case-studies/e-invoice/before.png",alt:"Legacy green home screen with a small QR scanner icon at the top right",caption:"The legacy home prioritised the carrier barcode and six shortcuts. Scanning a paper invoice required finding the small QR icon."},
 {label:"After · Scan-first redesign",src:"/case-studies/e-invoice/after.png",alt:"Purple redesigned home and invoice scanner with a large labelled primary action",caption:"Scan invoice (掃描發票) is now the primary action. The second screen shows the dedicated receipt scanner, with carrier barcode and prize features still accessible."},
] as const;
/** The source images use different compositions, so compare complete states rather than clipping them together. */
export function HomeBeforeAfterSlider(){
 return <div className="grid min-w-0 gap-6 md:grid-cols-2">{comparisons.map(item=><figure key={item.src} className="min-w-0 space-y-3"><h3 className="text-sm font-medium text-zinc-100">{item.label}</h3><ImageLightbox src={item.src} alt={item.alt} className="block w-full" disableHoverScale><div className="relative aspect-square overflow-hidden bg-zinc-900"><Image src={item.src} alt={item.alt} fill unoptimized className="object-cover object-center" sizes="(max-width:768px) 100vw, 50vw"/></div></ImageLightbox><figcaption className="text-sm leading-relaxed text-zinc-300">{item.caption}</figcaption></figure>)}</div>;
}
