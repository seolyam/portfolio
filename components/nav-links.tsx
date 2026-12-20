"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/#work", label: "Work", section: "/work" },
  { href: "/#about", label: "About" },
  { href: "/ask", label: "Ask" },
  { href: "/#contact", label: "Contact" },
] as const;

/** Primary nav; marks "Work" as the current location on case-study pages. */
export function NavLinks() {
  const pathname = usePathname();

  return navItems.map((item) => {
    const current =
      ("section" in item && pathname.startsWith(`${item.section}/`)) || pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={current ? "location" : undefined}
        className="nw-link min-h-11 px-1 text-ink"
      >
        {item.label}
      </Link>
    );
  });
}
