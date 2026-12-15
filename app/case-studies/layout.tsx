import { CaseStudyLeftAside } from "./_components/LegacyCaseStudyLeftAside";
import { PortfolioTwoColumnShell } from "@/app/(marketing)/legacy-portfolio/PortfolioTwoColumnShell";

export default function CaseStudiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortfolioTwoColumnShell
      mainWidth="full"
      leftAside={<CaseStudyLeftAside />}
    >
      {children}
    </PortfolioTwoColumnShell>
  );
}
