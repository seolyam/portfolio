import { CopyButton } from "@/components/copy-button";
import { OwlMark } from "@/components/owl-mark";
import { links, site } from "@/lib/site";

export function SiteFooter({ id }: { id?: string }) {
  return (
    <footer
      id={id}
      className="flex flex-col justify-between gap-10 border-t border-line pt-12 pb-8 sm:min-h-[72svh] sm:gap-16 sm:py-[calc(var(--gutter)*2.5)]"
    >
      <div className="nw-grid items-baseline gap-y-6" data-reveal-group>
        <div className="col-span-full md:col-span-3 lg:col-span-5">
          <h2
            data-reveal
            className="m-0 text-l-display font-medium leading-[1.1] tracking-[-0.02em] text-ink"
          >
            Let&rsquo;s talk.
          </h2>
        </div>

        <div
          data-reveal
          className="col-span-full flex flex-wrap items-center gap-4 md:col-span-3 md:justify-self-end lg:col-span-7"
        >
          <a
            href={`mailto:${site.email}`}
            className="nw-inline-link min-h-11 py-2 text-m-display font-medium tracking-[-0.01em] text-ink"
          >
            {site.email}
            <span className="nw-inline-arrow nw-inline-arrow-right" aria-hidden="true">
              &#x2192;
            </span>
          </a>
          <CopyButton value={site.email} label="email address" />
        </div>
      </div>

      <div className="nw-grid items-end">
        <div
          data-reveal
          className="col-span-full flex flex-nowrap items-end justify-between gap-2 sm:gap-6"
        >
          <p
            aria-hidden="true"
            className="m-0 whitespace-nowrap text-[11.8vw] font-semibold uppercase leading-[0.86] tracking-[-0.055em] text-ink sm:text-[clamp(2.5rem,0.4rem+8vw,9rem)] sm:tracking-[-0.05em]"
          >
            LHIAM LINGCO
          </p>
          <OwlMark className="h-auto w-[clamp(44px,12.5vw,148px)] shrink-0 pb-1" />
        </div>
      </div>

      <div className="nw-grid -mt-4 sm:mt-0">
        <div className="col-span-full flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <ul className="m-0 flex list-none flex-wrap items-center gap-x-6 gap-y-1 p-0">
            {links.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nw-link min-h-11 px-1 text-s font-medium text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <p className="m-0 font-mono text-xs-floor uppercase tracking-[0.06em] text-muted tabular-nums">
            &copy; 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
