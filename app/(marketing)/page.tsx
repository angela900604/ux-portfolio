import type { Metadata } from "next";
import Link from "next/link";
import { HomeSelectedWorkSection } from "./HomeSelectedWorkSection";

export const metadata: Metadata = {
  title: "Angela Yang — UI/UX Designer & Marketing Designer",
  description:
    "UI/UX Designer and Marketing Designer based in Vancouver.",
  alternates: { canonical: "https://www.ycnangelayang.com/" },
};

export default function HomePage() {
  return (
    <div className="portfolio-home pb-24 font-sans">
      <link
        rel="preload"
        as="image"
        href="/about/profile-v2.png"
      />
      <link
        rel="preload"
        as="image"
        href="/home/e-invoice-flagship-cover.png"
      />
      <link
        rel="preload"
        as="image"
        href="/case-studies/mina/mina-ai-hero.png"
      />
      <HomeSelectedWorkSection />
      <Link
        href="/haphy-3d"
        prefetch={false}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open interactive room in a new tab"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--brand-line-strong)] bg-[var(--brand-bg)] px-4 py-2 text-sm font-medium text-[var(--brand-text)] shadow-lg transition-colors hover:border-[var(--brand-accent)] hover:bg-[var(--brand-surface)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-focus)] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))]"
      >
        Interactive Room
      </Link>
    </div>
  );
}
