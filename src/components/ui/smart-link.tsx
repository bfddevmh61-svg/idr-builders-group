import Link from "next/link";
import type { ComponentProps } from "react";
import { isInternal } from "@/lib/links";

/** Client-side navigation for our own pages; new tab for other websites; plain link for tel: and mailto:. */
export function SmartLink({ href, prefetch, ...props }: { href: string; prefetch?: false } & Omit<ComponentProps<"a">, "href">) {
  if (isInternal(href)) return <Link href={href} prefetch={prefetch} {...props} />;
  if (href.startsWith("https://")) return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
  return <a href={href} {...props} />;
}
