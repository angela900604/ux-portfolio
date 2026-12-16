"use client";

import { usePathname } from "next/navigation";
import { PortfolioTwoColumnShell as LegacyPortfolioShell } from "./legacy-portfolio/PortfolioTwoColumnShell";
import { PortfolioTwoColumnShell } from "@/app/components/PortfolioTwoColumnShell";
import { PortfolioWorkFocusProvider } from "@/app/components/PortfolioWorkFocusContext";

export function MarketingLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const Shell = usePathname() === "/portfolio" ? LegacyPortfolioShell : PortfolioTwoColumnShell;
  return (
    <PortfolioWorkFocusProvider>
      <Shell mainWidth="editorial">
        {children}
      </Shell>
    </PortfolioWorkFocusProvider>
  );
}
