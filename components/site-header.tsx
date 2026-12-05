import Link from "next/link";
import { OwlMark } from "@/components/owl-mark";
import { ThemeToggle } from "@/components/theme-toggle";

const navItems = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
] as const;

export function SiteHeader() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 inline-flex min-h-11 items-center border border-line bg-ground px-4 font-mono text-xs-floor uppercase tracking-[0.06em] text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between border-b border-line bg-ground/95 px-gutter py-[calc(var(--gutter)*0.5)] backdrop-blur-xs transition-[background-color,border-color] duration-[var(--d-slow)] ease-inout-watch">
        <Link
          href="/"
          aria-label="Lhiam Lingco, home"
          className="nw-link inline-flex min-h-11 items-center gap-[14px] text-ink"
        >
          <OwlMark className="h-auto w-[44px] shrink-0" />
          <span className="hidden text-xs-floor font-[560] uppercase tracking-[0.32em] sm:inline">
            LHIAM LINGCO
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="flex items-center gap-3 text-s font-medium sm:gap-[clamp(14px,2vw,28px)]"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nw-link min-h-11 px-1 text-ink"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </header>
    </>
  );
}
