import { homeMetadata } from "./haphy-3d/home-metadata";
export const metadata = homeMetadata;
import Haphy3dPage from "./haphy-3d/page";

export default function HomePage() {
  return (
    <main className="h-dvh w-screen overflow-hidden bg-[#140e0b] text-zinc-100">
      <Haphy3dPage />
    </main>
  );
}
