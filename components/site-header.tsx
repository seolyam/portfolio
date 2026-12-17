import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import { OwlMark } from "@/components/owl-mark";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 inline-flex min-h-11 items-center border border-line bg-ground px-4 py-2 font-mono text-xs-floor uppercase tracking-[0.06em] text-ink focus:not-sr-only focus:fixed focus:top-[calc(var(--gutter)+3.25rem)] focus:left-gutter"
      >
        Skip to content
      </a>
      <header className="site-header fixed inset-x-0 top-0 z-20 flex items-center justify-between px-gutter py-[calc(var(--gutter)*0.5)]">
        <div className="relative flex min-h-11 items-center">
          <span
            className="pointer-events-none block w-[44px] shrink-0"
            data-owl-slot="header"
            aria-hidden="true"
          >
            <OwlMark className="h-auto w-full" ssrSlot="header" />
          </span>
          <Link
            href="/"
            aria-label="Lhiam Lingco, home"
            className="site-header-brand nw-link -ml-[44px] inline-flex min-h-11 items-center gap-[14px] pl-[44px] text-ink"
          >
            <span className="site-header-wm hidden pl-[14px] text-xs-floor font-[560] uppercase tracking-[0.32em] sm:inline">
              LHIAM LINGCO
            </span>
          </Link>
        </div>

        <nav
          aria-label="Primary"
          className="flex items-center gap-3 text-s font-medium sm:gap-[clamp(14px,2vw,28px)]"
        >
          <NavLinks />
          <ThemeToggle />
        </nav>
      </header>
    </>
  );
}
