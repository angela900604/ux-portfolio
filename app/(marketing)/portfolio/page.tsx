import type { Metadata } from "next";
import { HomeSelectedWorkSection } from "../HomeSelectedWorkSection";

export const metadata: Metadata = {
  title: "Angela Yang — Product Designer · UI/UX & Brand",
  description:
    "Product Designer — UI/UX & Brand, based in Vancouver. Government, AI and brand design.",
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
