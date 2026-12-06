import Link from "next/link";
import { WorkPeek } from "@/components/home/work-peek";
import { getAlsoProjects, getSelectedProjects } from "@/lib/work";

export function WorkIndex() {
  const selected = getSelectedProjects();
  const also = getAlsoProjects()[0];
  const alsoRepo = also?.subItems?.[0]?.repositoryUrl ?? also?.repositoryUrl;
  const alsoLabel = also?.subItems?.[0]?.title ?? also?.title;

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="nw-grid pt-[calc(var(--gutter)*2)] pb-[calc(var(--gutter)*3)] lg:pb-[calc(var(--gutter)*2.5)]"
    >
      <h2
        id="work-heading"
        data-reveal
        className="col-span-3 m-0 mb-7 text-l-display font-medium leading-[1.1] tracking-normal text-ink sm:col-span-4 lg:col-span-8"
      >
        Selected work
      </h2>
      <span
        data-reveal
        className="col-span-1 mb-7 justify-self-end self-end font-mono text-xs-floor tracking-[0.02em] text-muted tabular-nums sm:col-span-2 lg:col-span-4"
      >
        ({selected.length})
      </span>

      <ol
        id="work-index-list"
        data-reveal-group
        className="col-span-full m-0 list-none border-t border-line p-0"
      >
        {selected.map((project, index) => {
          const next = selected[index + 1];
          const isPairedWithNext = Boolean(project.pairedSlug && next?.slug === project.pairedSlug);
          const number = String(index + 1).padStart(2, "0");

          return (
            <li
              key={project.slug}
              data-reveal
              data-peek-src={project.cover?.src}
              className={`border-b ${
                isPairedWithNext ? "border-b-transparent" : "border-b-line"
              }`}
            >
              <Link
                href={`/work/${project.slug}`}
                className="nw-wipe nw-wipe-bleed work-row-link"
              >
                <span className="work-row-n nw-wipe-muted font-mono text-xs-floor tracking-[0.02em] text-muted tabular-nums">
                  {number}
                </span>
                <span className="work-row-t text-current">
                  {project.shortTitle ?? project.title}
                </span>
                <span className="work-row-r nw-wipe-muted text-s text-muted">
                  {project.role}
                </span>
                <span className="work-row-w nw-wipe-muted text-s text-muted">
                  {project.summary}
                </span>
                <span className="work-row-go" aria-hidden="true">
                  &#x2192;
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      {also && alsoRepo && alsoLabel ? (
        <p data-reveal className="col-span-full mt-5 mb-0 text-s text-muted">
          Also:{" "}
          <a
            href={alsoRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="nw-prose-link"
          >
            {alsoLabel}
          </a>{" "}
          ({also.summary})
        </p>
      ) : null}

      <WorkPeek listId="work-index-list" />
    </section>
  );
}
