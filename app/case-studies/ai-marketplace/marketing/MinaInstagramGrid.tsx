"use client";
import Image from "next/image";
import { ImageLightbox } from "@/app/components/ImageLightbox";
const artwork=[
  {src:"/case-studies/mina/instagram/mina-social-01.png",caption:"Selling Agent — one-photo listing proposition"},
  {src:"/case-studies/mina/instagram/mina-social-03.png",caption:"Concierge — introducing the service"},
  {src:"/case-studies/mina/instagram/mina-social-06.png",caption:"Concierge — pickup call to action"},
];
export function MinaInstagramGrid(){
 return <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">{artwork.map(item=><figure key={item.src} className="min-w-0 space-y-3"><ImageLightbox src={item.src} alt={item.caption} className="block w-full" disableHoverScale><Image src={item.src} alt={item.caption} width={819} height={1024} className="h-auto w-full object-contain" sizes="(max-width:640px) 100vw, 33vw" unoptimized/></ImageLightbox><figcaption className="text-sm text-zinc-300">{item.caption}</figcaption></figure>)}</div>;
}
