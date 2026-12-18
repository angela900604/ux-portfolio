import type { Metadata } from "next";
import { HomeSelectedWorkSection } from "../HomeSelectedWorkSection";

export const metadata: Metadata = {
  title: "Angela Yang — UI/UX Designer & Marketing Designer",
  description:
    "UI/UX Designer and Marketing Designer based in Vancouver.",
};

export default function HomePage() {
  return (
    <div className="pb-12 font-sans">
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
    </div>
  );
}
