import { principles, site } from "@/lib/site";

export function Statement() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="nw-grid py-12 sm:py-[calc(var(--gutter)*2)]"
    >
      <div className="col-span-full lg:col-start-3 lg:col-end-11">
        <h2
          id="about-heading"
          data-reveal
          className="m-0 text-l-display font-medium leading-[1.12] tracking-[-0.02em] text-ink"
        >
          {site.bio.lead}
        </h2>
      </div>

      <div
        data-reveal-group
        className="col-span-full mt-12 grid grid-cols-1 gap-x-gutter gap-y-10 sm:mt-16 md:grid-cols-3 lg:mt-20"
      >
        {principles.map((principle) => (
          <div key={principle.title} data-reveal className="border-t border-line pt-5">
            <h3 className="m-0 text-m-display font-medium leading-[1.3] tracking-[-0.01em] text-ink">
              {principle.title}
            </h3>
            <p className="mt-3 mb-0 max-w-[44ch] text-body leading-[1.6] text-muted">
              {principle.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
