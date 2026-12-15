"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PORTFOLIO_LEFT_RAIL_WIDTH_CLASS } from "@/lib/portfolio-shell";
import { SITE_GUTTER_CLASS, SITE_SHELL_CONTAINER } from "@/lib/site-shell";

const HOVER_NAV = "transition hover:text-[color:var(--nav-accent-blue)]";

/** Joseph Chen–style nav: 12px uppercase links with wide tracking. */
const NAV_LINKS_CLASS =
  "flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.16em] sm:gap-8";

const NAV_LINK_BASE =
  "inline-flex min-h-[44px] items-center px-1 transition-opacity";

export function SiteTopNav({ theme = "dark" }: { theme?: "dark" | "paper" }) {
  const pathname = usePathname();
  const isPaper = theme === "paper";

  const brandTypography =
    "font-serif text-[clamp(1rem,2.3vw,1.4rem)] font-medium normal-case tracking-normal whitespace-nowrap";

  const brandClass = isPaper
    ? `${NAV_LINK_BASE} ${brandTypography} text-ink transition hover:opacity-80`
    : `${NAV_LINK_BASE} ${brandTypography} text-zinc-300 ${HOVER_NAV}`;

  const navLinkClass = (href: string) => {
    const active =
      href === "/portfolio"
        ? pathname === "/portfolio" || pathname.startsWith("/case-studies/")
        : pathname === href || pathname.startsWith(`${href}/`);
    if (isPaper) {
      return `${NAV_LINK_BASE} ${
        active
          ? "text-ink opacity-100"
          : "text-ink-muted opacity-80 hover:text-ink hover:opacity-100"
      }`;
    }
    return `${NAV_LINK_BASE} ${
      active
        ? "opacity-100 text-zinc-200"
        : `opacity-100 text-zinc-500 hover:opacity-100 ${HOVER_NAV}`
    }`;
  };

  const headerClass = isPaper
    ? "fixed top-0 left-0 right-0 z-[60] flex h-14 items-center border-b border-ink-line bg-paper/90 backdrop-blur-md"
    : "fixed top-0 left-0 right-0 z-[60] flex h-14 items-center border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-md";

  const railBorderClass = isPaper ? "border-ink-line" : "border-zinc-800";

  return (
    <header className={headerClass}>
      {/* &lt; lg: same horizontal padding as stacked left rail */}
      <div
        className={`relative flex h-full w-full items-center ${SITE_GUTTER_CLASS} lg:hidden`}
      >
        <div className="relative z-[1] flex min-w-0 flex-1 justify-start">
          <Link href="/portfolio" className={brandClass}>
            Angela Yang
          </Link>
        </div>
        <nav
          className={`relative z-[1] flex flex-1 shrink-0 items-center justify-end ${NAV_LINKS_CLASS}`}
        >
          <Link href="/portfolio" className={navLinkClass("/portfolio")}>
            Home
          </Link>
          <Link href="/about" className={navLinkClass("/about")}>
            About
          </Link>
        </nav>
      </div>

      {/* lg+: left cell = rail width + padding; right = same shell as main column */}
      <div className="hidden h-full min-h-0 w-full min-w-0 lg:flex lg:flex-row">
        <div
          className={`flex shrink-0 items-center border-r ${railBorderClass} ${SITE_GUTTER_CLASS} ${PORTFOLIO_LEFT_RAIL_WIDTH_CLASS}`}
        >
          <Link href="/portfolio" className={brandClass}>
            Angela Yang
          </Link>
        </div>
        <div
          className={`flex min-h-0 min-w-0 flex-1 items-stretch ${SITE_SHELL_CONTAINER}`}
        >
          <div className="relative flex h-full w-full min-w-0 items-center">
            <nav
              className={`relative z-[1] flex flex-1 shrink-0 items-center justify-end ${NAV_LINKS_CLASS}`}
            >
              <Link href="/portfolio" className={navLinkClass("/portfolio")}>
                Home
              </Link>
              <Link href="/about" className={navLinkClass("/about")}>
                About
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
