import type { Metadata } from "next";
import Link from "next/link";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found | IDR Builders Group" };

export default function NotFound() {
  const button = "inline-flex h-11 items-center rounded-full px-6 font-semibold transition";
  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:py-28">
        <p className="text-7xl font-extrabold tracking-tight text-primary sm:text-8xl">404</p>
        <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">The page you are looking for may have moved or no longer exists.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={`${button} bg-primary text-primary-foreground hover:opacity-90`}>Go to the home page</Link>
          <Link href="/contact-us" className={`${button} border hover:bg-muted`}>Contact us</Link>
        </div>
      </div>
    </SiteLayout>
  );
}
