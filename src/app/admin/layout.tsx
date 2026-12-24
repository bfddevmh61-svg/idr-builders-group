import type { Metadata } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Admin | IDR Builders Group", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Never pre-render admin pages: each request needs its own security nonce.
  await connection();
  return <div className="min-h-screen bg-sand">{children}</div>;
}
