import type { Metadata } from "next";
import Link from "next/link";
import { NotFoundOwl } from "@/components/not-found-owl";

export const metadata: Metadata = {
  title: "Nothing here",
  description: "The owl kept watch on this address. No page came through.",
};

export default function NotFound() {
  return (
    <>
      <main
        id="main"
        data-not-found
        className="nw-grid min-h-[calc(100svh-5rem)] content-start items-center gap-y-10 pt-28 pb-16 sm:pt-36 lg:content-center"
      >
        <div className="col-span-full lg:col-start-8 lg:col-end-13 lg:row-start-1 lg:justify-self-end">
          <NotFoundOwl className="h-auto w-[clamp(150px,34vw,460px)] -translate-x-[3.26%] lg:translate-x-0" />
        </div>

        <div className="col-span-full lg:col-start-1 lg:col-end-8 lg:row-start-1">
          <p className="m-0 font-mono text-xs-floor uppercase tracking-[0.06em] text-muted tabular-nums">
            404 · Nothing on watch
          </p>
          <h1 className="nw-section-title mt-6 text-[clamp(3rem,1rem+6.4vw,8rem)]">
            Nothing moves here.
          </h1>
          <p className="mt-8 mb-0 max-w-[40ch] text-m-display leading-[1.35] tracking-[-0.01em] text-muted">
            I kept watch on this address all night. No page came through. It may have flown, or it
            was never here.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="nw-wipe inline-flex min-h-11 items-center gap-2 border border-line px-5 text-s font-medium text-ink"
            >
              Back to home <span aria-hidden="true">&#x2192;</span>
            </Link>
            <Link
              href="/#work"
              className="nw-wipe inline-flex min-h-11 items-center gap-2 border border-line px-5 text-s font-medium text-ink"
            >
              Selected work
            </Link>
          </div>
        </div>
      </main>
      <footer className="nw-grid border-t border-line py-6">
        <p className="col-span-full m-0 font-mono text-xs-floor uppercase tracking-[0.06em] text-muted tabular-nums">
          &copy; 2026 Lhiam Lingco
        </p>
      </footer>
    </>
  );
}
