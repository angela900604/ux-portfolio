"use client";

import Image from "next/image";
import Link from "next/link";
import { EInvoiceHomeProjectCover } from "@/app/components/EInvoiceHomeProjectCover";
import { MinaHomeProjectCover } from "@/app/components/MinaHomeProjectCover";
import { HomeProjectCategoryBadge } from "./ProjectCardTag";
import { FadeInSection } from "@/app/components/FadeInSection";
import type { MarketingWorkItem } from "@/lib/marketing-work";
import { MARKETING_SECTION_TITLE_CLASS } from "./marketing-section-title";

function CoverMedia({
  item,
  priority = false,
}: {
  item: MarketingWorkItem;
  priority?: boolean;
}) {
  const c = item.cover;
  if (c.kind === "e-invoice") return <EInvoiceHomeProjectCover />;
  if (c.kind === "mina") return <MinaHomeProjectCover />;
  return (
    <Image
      src={c.src}
      alt=""
      fill
      priority={priority}
      unoptimized={item.coverUnoptimized === true}
      className="object-contain transition duration-500 ease-out"
      sizes="(max-width: 639px) 100vw, (max-width: 1480px) 50vw, 720px"
    />
  );
}

const roles:Record<string,string>={"e-invoice-app":"Lead product design · UX research","ai-marketplace":"Sole product designer","baskin-robbins":"Product / UX designer","government-backend":"Product / UX designer","phyphyya":"Founder · Brand designer","momi-animal-health":"Social & campaign design","admission-hub":"Digital marketing intern","atlas-nova":"UX/UI design intern","ea-community-concept":"Sole UX designer"};
function homeCategoryLabel(item: MarketingWorkItem): string {
  return item.portfolioFocus === "product" ? "UI/UX design" : item.slug==="phyphyya"?"Brand design":"Marketing design";
}

export function MarketingSelectedWorkGrid({
  items,
}: {
  items: readonly MarketingWorkItem[];
}) {
  return (
    <ul className="mt-10 grid grid-cols-1 items-stretch gap-x-8 gap-y-16 font-sans sm:grid-cols-2 sm:gap-y-20">
      {items.map((item, i) => (
        <li key={item.slug} className="min-h-0">
          <FadeInSection
            className="h-full"
            delay={0.05 + i * 0.05}
            eager={i < 2}
          >
            <Link href={item.href} className="group flex h-full flex-col">
              <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-zinc-800">
                <CoverMedia item={item} priority={i < 2} />
              </div>

              <div className="mt-5 flex flex-1 flex-col sm:mt-6">
                <div className="mb-3">
                  <HomeProjectCategoryBadge>
                    {homeCategoryLabel(item)}
                  </HomeProjectCategoryBadge>
                </div>

                <h3
                  className={`${MARKETING_SECTION_TITLE_CLASS} transition-colors group-hover:text-zinc-400`}
                >
                  {item.title}
                </h3>
                <p className="mt-2 text-xs font-medium text-zinc-400">{item.year} · {roles[item.slug]}</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">{item.description}</p>
              </div>
            </Link>
          </FadeInSection>
        </li>
      ))}
      <li className="flex min-h-[180px] flex-col justify-center border-t border-zinc-700 pt-8 sm:pt-0"><h3 className="text-2xl font-medium text-zinc-100">Let’s build something meaningful.</h3><p className="mt-3 text-sm text-zinc-300">Interested in my product design work? I’d love to connect.</p><a className="mt-5 w-fit text-sm text-zinc-200 underline underline-offset-4" href="mailto:angela900604@gmail.com">Get in touch ↗</a></li>
    </ul>
  );
}
