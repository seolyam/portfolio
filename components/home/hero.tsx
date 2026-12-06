import { ManilaClock } from "@/components/manila-clock";
import { OwlMark } from "@/components/owl-mark";
import { links } from "@/lib/site";
import { formatManilaTime } from "@/lib/time";

export function Hero() {
  const initialTime = formatManilaTime();
  const resumeLink = links.find((link) => link.id === "resume");

  return (
    <section className="nw-grid hero-section" aria-labelledby="hero-name">
      <h1 id="hero-name" className="hero-name">
        <span className="hero-slot" data-owl-slot="hero" aria-hidden="true">
          <OwlMark className="h-auto w-full" ssrSlot="hero" />
        </span>
        <span className="hero-l1 block">Lhiam </span>
        <span className="hero-l2 block">Lingco</span>
      </h1>

      <p className="hero-lede">
        <strong className="font-medium text-ink">Software engineer.</strong> Full-stack web apps
        from the data model up, and AI that never gets the last word.
      </p>

      <div className="hero-corners font-mono text-xs-floor tracking-[0.02em]">
        <span>
          Philippines · UTC+8 · <ManilaClock initialTime={initialTime} />
        </span>

        <span className="inline-flex items-center gap-2.5">
          <span className="inline-block size-[7px] shrink-0 bg-accent" aria-hidden="true" />
          <span>Open to roles ·</span>
          {resumeLink ? (
            <a
              href={resumeLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="nw-inline-link min-h-11 py-2 text-ink"
            >
              {resumeLink.label}
              <span className="nw-inline-arrow" aria-hidden="true">
                &#x2197;
              </span>
            </a>
          ) : null}
        </span>
      </div>
    </section>
  );
}
