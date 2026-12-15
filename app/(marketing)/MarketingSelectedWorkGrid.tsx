"use client";

import Image from "next/image";
import { HaphyMark } from "@/app/components/HaphyMark";
import Link from "next/link";
import { EInvoiceHomeProjectCover } from "@/app/components/EInvoiceHomeProjectCover";
import { MinaHomeProjectCover } from "@/app/components/MinaHomeProjectCover";
import { HomeProjectCategoryBadge } from "@/app/components/ProjectCardTag";
import { FadeInSection } from "@/app/components/FadeInSection";
import type { MarketingWorkItem } from "@/lib/marketing-work";
import { MARKETING_SECTION_TITLE_CLASS } from "@/lib/marketing-section-title";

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
  return item.portfolioFocus === "product" ? "UIUX design" : "Marketing design";
}

export function MarketingSelectedWorkGrid({
  items,
}: {
  items: readonly MarketingWorkItem[];
}) {
  return (
    <>
    <ul className="mt-10 grid grid-cols-1 items-stretch gap-x-8 gap-y-16 font-sans sm:grid-cols-2 sm:gap-y-20">
      {items.map((item, i) => (
        <li key={item.slug} className="min-h-0">
          <FadeInSection
            className="h-full"
            delay={0.05 + i * 0.05}
            eager={i < 2}
          >
            <Link href={item.href} className="group flex h-full flex-col rounded-[var(--brand-radius-md)]">
              <div className="relative aspect-[16/9] overflow-hidden brand-media bg-zinc-900">
                <CoverMedia item={item} priority={i < 2} />
              </div>

              <div className="mt-5 flex flex-1 flex-col sm:mt-6">
                <div className="mb-3">
                  <HomeProjectCategoryBadge>
                    {homeCategoryLabel(item)}
                  </HomeProjectCategoryBadge>
                </div>

                <h3
                  className={`${MARKETING_SECTION_TITLE_CLASS} transition-colors group-hover:text-[var(--brand-accent-hover)]`}
                >
                  {item.title}
                </h3>
              </div>
            </Link>
          </FadeInSection>
        </li>
      ))}
    </ul>
    <div className="mt-14 flex items-center justify-center gap-4 opacity-80" aria-hidden="true"><span className="h-px w-10 bg-[var(--brand-line)]"/><HaphyMark/><span className="h-px w-10 bg-[var(--brand-line)]"/></div>
    </>
  );
}
