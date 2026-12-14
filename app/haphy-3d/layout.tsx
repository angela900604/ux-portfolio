import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Haphy’s Christmas Room | Angela Yang",
  description: "Explore Angela Yang’s interactive Christmas room and selected portfolio work.",
};

export default function Haphy3dLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh w-screen overflow-hidden bg-[#140e0b] text-zinc-100">{children}</div>;
}
