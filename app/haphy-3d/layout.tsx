import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Haphy 3D preview",
  description: "Local preview of the Haphy Christmas room. This route is not the production homepage.",
};

export default function Haphy3dLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh w-screen overflow-hidden bg-[#140e0b] text-zinc-100">{children}</div>;
}
