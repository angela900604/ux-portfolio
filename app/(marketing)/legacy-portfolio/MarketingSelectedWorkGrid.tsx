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
      className="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
      sizes="(max-width: 639px) 100vw, (max-width: 1480px) 50vw, 720px"
    />
  );
}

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
              </div>
            </Link>
          </FadeInSection>
        </li>
      ))}
      <li className="min-h-0">
        <FadeInSection className="h-full" delay={0.1}>
          <Link href="/haphy-3d" prefetch={false} className="group flex h-full flex-col">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-zinc-800">
              <Image
                src="/haphy-3d/room-fallback.png"
                alt=""
                fill
                className="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 639px) 100vw, (max-width: 1480px) 50vw, 720px"
              />
            </div>
            <div className="mt-5 flex flex-1 flex-col sm:mt-6">
              <div className="mb-3">
                <HomeProjectCategoryBadge>Interactive experience</HomeProjectCategoryBadge>
              </div>
              <h3 className={`${MARKETING_SECTION_TITLE_CLASS} transition-colors group-hover:text-zinc-400`}>
                Haphy’s Cozy Christmas Room
              </h3>
            </div>
          </Link>
        </FadeInSection>
      </li>
    </ul>
  );
}
