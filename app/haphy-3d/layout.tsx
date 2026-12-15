import { homeMetadata } from "./home-metadata";
export const metadata = homeMetadata;

export default function Haphy3dLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh w-screen overflow-hidden bg-[#140e0b] text-zinc-100">{children}</div>;
}
