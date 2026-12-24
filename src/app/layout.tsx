import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { env } from "@/lib/env";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  icons: { icon: "/images/logo-256.png", apple: "/images/logo-256.png" },
};
export const viewport: Viewport = { themeColor: "#111315" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} h-full`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
