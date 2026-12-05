import type { Metadata } from "next";
import Link from "next/link";
import { OwlMark } from "@/components/owl-mark";

export const metadata: Metadata = {
  title: "Illegal move",
  description: "That route is not on the board.",
};

export default function NotFound() {
  return (
    <>
      <main
        id="main"
        className="nw-grid min-h-[calc(100svh-5rem)] content-center gap-y-8 pt-28 pb-16"
      >
        <div className="col-span-full lg:col-start-5 lg:col-end-11">
          <OwlMark
            closed
            title="Lhiam Lingco owl mark with eyes closed"
            className="h-auto w-[clamp(140px,22vw,240px)]"
          />
          <h1 className="mt-10 mb-0 text-xl-display font-semibold leading-[0.95] tracking-[-0.035em] text-ink">
            Illegal move.
          </h1>
          <p className="mt-5 mb-0 max-w-[42ch] text-body leading-[1.6] text-muted">
            That route is not on the board.
          </p>
          <div className="mt-8">
            <Link
              href="/"
              className="nw-wipe inline-flex min-h-11 items-center gap-2 border border-line px-5 text-s font-medium text-ink"
            >
              Back to home <span aria-hidden="true">&#x2192;</span>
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
