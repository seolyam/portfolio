import { education, experience } from "@/lib/record";

/** Where the owner has worked and studied: the record a recruiter scans for. */
export function Record() {
  const degree = education[0];
  return (
    <section aria-labelledby="record-title" className="nw-grid gap-y-8 pt-4 pb-tight sm:pt-[calc(var(--gutter)*1)]">
      <h2
        id="record-title"
        data-reveal
        className="col-span-full m-0 text-l-display font-medium leading-[1.1] tracking-normal text-ink"
      >
        Record
      </h2>
      <ol data-reveal-group className="col-span-full m-0 list-none p-0">
        {experience.map((entry) => (
          <li
            key={entry.title + entry.org}
            data-reveal
            className="nw-grid border-t border-line py-6 !px-0 gap-y-2"
          >
            <p className="col-span-full m-0 font-mono text-xs-floor tracking-[0.02em] text-muted lg:col-span-3">
              {entry.period}
            </p>
            <div className="col-span-full lg:col-span-9">
              <p className="m-0 text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] font-medium leading-[1.2] tracking-[-0.015em] text-ink">{entry.title}</p>
              <p className="mt-1 mb-0 text-s text-muted">{entry.org}</p>
              <p className="mt-3 mb-0 max-w-[68ch] text-s leading-[1.5] text-ink">{entry.points[0]}</p>
            </div>
          </li>
        ))}
        <li data-reveal className="nw-grid border-y border-line py-6 !px-0 gap-y-2">
          <p className="col-span-full m-0 font-mono text-xs-floor tracking-[0.02em] text-muted lg:col-span-3">
            {degree.period}
          </p>
          <div className="col-span-full lg:col-span-9">
            <p className="m-0 text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] font-medium leading-[1.2] tracking-[-0.015em] text-ink">{degree.title}</p>
            <p className="mt-1 mb-0 text-s text-muted">{degree.org}</p>
            <p className="mt-3 mb-0 text-s text-ink">{degree.points.join(" · ")}</p>
          </div>
        </li>
      </ol>
    </section>
  );
}
