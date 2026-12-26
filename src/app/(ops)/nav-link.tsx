"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** One entry of the menu. The page that is open stands out. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const isHere = usePathname().startsWith(href);
  return (
    <Link href={href} aria-current={isHere ? "page" : undefined} className={isHere ? "font-medium" : "text-muted hover:text-ink"}>
      {children}
    </Link>
  );
}
