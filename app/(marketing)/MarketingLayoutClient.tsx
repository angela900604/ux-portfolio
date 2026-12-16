"use client";

import { usePathname } from "next/navigation";
import { PortfolioTwoColumnShell } from "@/app/components/PortfolioTwoColumnShell";
import { PortfolioWorkFocusProvider } from "@/app/components/PortfolioWorkFocusContext";

export function MarketingLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if(pathname === "/portfolio") return <>{children}</>;
  const Shell = PortfolioTwoColumnShell;
  return (
    <PortfolioWorkFocusProvider>
      <Shell mainWidth="editorial">
        {children}
      </Shell>
    </PortfolioWorkFocusProvider>
  );
}
