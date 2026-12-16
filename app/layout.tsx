import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600"],
});

const serifDisplay = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif-display",
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  /** Short title for link previews (iMessage, LINE, Slack, etc.) */
  title: "Angela Yang — Product Designer · UI/UX & Brand",
  description:
    "Product Designer — UI/UX & Brand. Government-scale digital services, AI products, research and design systems—Cursor & Claude in the workflow.",
  openGraph: {
    title: "Angela Yang — Product Designer · UI/UX & Brand",
    description:
      "Product Designer — UI/UX & Brand. Government-scale digital services, AI products, research and design systems.",
    type: "website",
    siteName: "Angela Yang",
  },
  twitter: {
    card: "summary_large_image",
    title: "Angela Yang — Product Designer · UI/UX & Brand",
    description:
      "Product Designer — UI/UX & Brand. Government-scale digital services, AI products, research and design systems.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serifDisplay.variable} scroll-smooth`}
    >
      <body className="min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
