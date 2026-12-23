import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import type { Cover, CraftDetail } from "@/lib/projects";
import {
  clampDescription,
  getSelectedProjectBySlug,
  getSelectedProjects,
  resolveNextCaseStudy,
} from "@/lib/work";

function CoverPicture({ cover }: { cover: Cover }) {
  if (!cover.mobileSrc) {
    return (
      <div className="relative aspect-[16/10] max-h-[88svh] w-full overflow-hidden border-y border-line bg-ink/5">
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-top"
        />
      </div>
    );
  }

  const {
    props: { srcSet: mobileSrcSet, sizes: mobileSizes },
  } = getImageProps({
    src: cover.mobileSrc,
    alt: cover.alt,
    fill: true,
    priority: true,
    sizes: "100vw",
  });

  const {
    props: { alt, ...desktopProps },
  } = getImageProps({
    src: cover.src,
    alt: cover.alt,
    fill: true,
    priority: true,
    fetchPriority: "high",
    sizes: "100vw",
    className: "object-cover object-top",
  });

  return (
    <div className="relative aspect-[15/16] max-h-[88svh] w-full overflow-hidden border-y border-line bg-ink/5 sm:aspect-[16/10]">
      <picture>
        <source media="(max-width: 639px)" srcSet={mobileSrcSet} sizes={mobileSizes} />
        <img alt={alt} {...desktopProps} />
      </picture>
    </div>
  );
}

const LABEL = "font-mono text-xs-floor uppercase tracking-[0.06em] text-muted";

function BlockHeading({ id, children, className = "lg:pt-1", reveal }: { id: string; children: string; className?: string; reveal?: boolean }) {
  return (
    <h2
      id={id}
      data-reveal={reveal}
      className={`col-span-full m-0 font-mono text-xs-floor font-medium uppercase tracking-[0.06em] text-muted lg:sticky lg:top-24 lg:col-start-1 lg:col-end-5 ${className}`}
    >
      {children}
    </h2>
  );
}

/** A ruled section with its label in the left columns: Context, The idea, Outcome. */
function Block({ id, title, gap = "gap-y-4", headingClass, children }: { id: string; title: string; gap?: string; headingClass?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} data-reveal-group className="nw-grid">
      <div className={`col-span-full grid grid-cols-subgrid items-start ${gap} border-t border-line py-tight sm:py-20`}>
        <BlockHeading id={id} className={headingClass} reveal>
          {title}
        </BlockHeading>
        {children}
      </div>
    </section>
  );
}

function CraftItem({ item, first }: { item: CraftDetail; first: boolean }) {
  const { plate } = item;
  const copy = (
    <>
      <h3 className="m-0 text-m-display font-medium leading-[1.3] tracking-[-0.01em] text-ink">
        {item.title}
      </h3>
      <p className="m-0 text-body leading-[1.6] text-muted">{item.body}</p>
    </>
  );

  if (!plate) {
    const copyClass = "col-span-full flex max-w-[60ch] flex-col gap-3 lg:col-start-5 lg:col-end-13";
    if (!first) {
      return (
        <div data-reveal className={copyClass}>
          {copy}
        </div>
      );
    }
    return (
      <div data-reveal className="col-span-full grid grid-cols-subgrid items-start gap-y-4">
        <BlockHeading id="craft-heading">Craft</BlockHeading>
        <div className={copyClass}>{copy}</div>
      </div>
    );
  }

  return (
    <div data-reveal className="col-span-full grid grid-cols-subgrid items-start gap-y-6">
      <div className="col-span-full flex max-w-[60ch] flex-col gap-3 lg:sticky lg:top-24 lg:col-start-1 lg:col-end-5">
        {first ? (
          <h2
            id="craft-heading"
            className="m-0 mb-2 font-mono text-xs-floor font-medium uppercase tracking-[0.06em] text-muted"
          >
            Craft
          </h2>
        ) : null}
        {copy}
      </div>

      <figure className="col-span-full m-0 lg:col-start-5 lg:col-end-13">
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-line bg-ink/5">
          <Image
            src={plate.src}
            alt={plate.alt}
            fill
            sizes="(max-width: 1023px) calc(100vw - 32px), 66vw"
            className="object-cover object-top"
          />
        </div>
        <figcaption className="mt-3 max-w-[65ch] text-s leading-[1.5] text-muted">
          <span className="font-mono text-xs-floor uppercase tracking-[0.06em] text-ink">
            {plate.label} ·{" "}
          </span>
          {plate.caption}
        </figcaption>
      </figure>
    </div>
  );
}

type CaseStudyPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getSelectedProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getSelectedProjectBySlug(slug);
  if (!project) return {};

  const description = clampDescription(
    project.caseStudy ? `${project.summary}. ${project.caseStudy.outcome}` : project.summary,
  );
  const images = project.cover
    ? [{ url: project.cover.src, alt: project.cover.alt }]
    : undefined;

  return {
    title: project.title,
    description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: project.title,
      description,
      url: `/work/${project.slug}`,
      type: "article",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description,
      images: project.cover ? [project.cover.src] : undefined,
    },
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const project = getSelectedProjectBySlug(slug);
  if (!project || !project.caseStudy) notFound();

  const { caseStudy } = project;
  const nextStudy = resolveNextCaseStudy(project.slug);
  const externalLinks = [
    project.liveUrl ? { label: "Live", href: project.liveUrl } : null,
    project.repositoryUrl ? { label: "Source", href: project.repositoryUrl } : null,
    project.communityUrl ? { label: "Community", href: project.communityUrl } : null,
  ].filter((item): item is { label: string; href: string } => item !== null);

  return (
    <>
      <main id="main" className="pt-28 sm:pt-36">
        <article>
          {/* Header block */}
          <header className="nw-grid gap-y-6 pb-10 sm:pb-14">
            <div className="col-span-full">
              <Link
                href="/#work"
                className="nw-link min-h-11 font-mono text-xs-floor uppercase tracking-[0.06em] text-muted"
              >
                &#x2190;&nbsp;Selected work
              </Link>
            </div>

            <div className="col-span-full lg:col-span-10">
              <h1 className="m-0 text-[clamp(3rem,1rem+8.5vw,10.5rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-ink">
                {project.title}
              </h1>
              <p className="mt-5 mb-0 max-w-[46ch] text-m-display leading-[1.35] tracking-[-0.01em] text-muted">
                {project.summary}
              </p>
            </div>

            {project.credit ? (
              <p className="col-span-full m-0 border-l-2 border-accent-text pl-4 text-s leading-[1.5] text-ink lg:col-span-8">
                {project.credit}
              </p>
            ) : null}

            {/* Meta row */}
            <dl className="col-span-full m-0 mt-4 grid grid-cols-1 gap-x-gutter gap-y-6 border-t border-line pt-6 sm:grid-cols-3">
              <div>
                <dt className={LABEL}>Role</dt>
                <dd className="m-0 mt-1.5 text-s font-medium text-ink">
                  {project.role}
                  {project.status !== "Live" ? ` · ${project.status}` : null}
                </dd>
              </div>

              {project.stack?.length ? (
                <div>
                  <dt className={LABEL}>Stack</dt>
                  <dd className="m-0 mt-1.5 text-s text-ink">{project.stack.join(", ")}</dd>
                </div>
              ) : null}

              {externalLinks.length ? (
                <div>
                  <dt className={LABEL}>Links</dt>
                  <dd className="m-0 mt-0.5 flex flex-wrap items-center gap-x-5 gap-y-1">
                    {externalLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nw-inline-link min-h-11 py-2 text-s font-medium text-ink"
                      >
                        {link.label}
                        <span className="nw-inline-arrow" aria-hidden="true">
                          &#x2197;
                        </span>
                      </a>
                    ))}
                  </dd>
                </div>
              ) : null}
            </dl>
          </header>

          {/* Full-bleed cover plate (15:16 on phones when mobileSrc exists, 16:10 otherwise; capped at 88svh) */}
          {project.cover ? (
            <section aria-label={`${project.title} preview`} className="pb-12 sm:pb-16">
              <figure className="m-0">
                <CoverPicture cover={project.cover} />
                <figcaption className="mt-3 max-w-[calc(65ch+var(--gutter)*2)] px-gutter text-s leading-[1.5] text-muted">
                  {project.cover.caption ?? project.cover.alt}
                </figcaption>
              </figure>
            </section>
          ) : null}

          <Block id="context-heading" title="Context">
            <div
              data-reveal
              className="col-span-full flex max-w-[60ch] flex-col gap-5 lg:col-start-5 lg:col-end-13"
            >
              <p className="m-0 text-body leading-[1.6] text-ink">{caseStudy.context}</p>
              <p className="m-0 text-body leading-[1.6] text-muted">{caseStudy.role}</p>
            </div>
          </Block>

          {/* Omitted when absent, e.g. Umamin */}
          {caseStudy.idea ? (
            <Block id="idea-heading" title="The idea" headingClass="lg:pt-2">
              <p
                data-reveal
                className="col-span-full m-0 max-w-[38ch] text-l-display font-medium leading-[1.15] tracking-[-0.02em] text-ink lg:col-start-5 lg:col-end-13"
              >
                {caseStudy.idea}
              </p>
            </Block>
          ) : null}

          <section aria-labelledby="craft-heading" data-reveal-group className="nw-grid">
            <div className="col-span-full grid grid-cols-subgrid gap-y-14 border-t border-line py-tight sm:py-20 lg:gap-y-20">
              {caseStudy.craft.map((item, index) => (
                <CraftItem key={item.title} item={item} first={index === 0} />
              ))}
            </div>
          </section>

          <Block id="outcome-heading" title="Outcome" gap="gap-y-6">
            <div className="col-span-full flex flex-col gap-10 lg:col-start-5 lg:col-end-13">
              <p data-reveal className="m-0 max-w-[60ch] text-body leading-[1.6] text-ink">
                {caseStudy.outcome}
              </p>

              {project.metrics?.length ? (
                <dl
                  data-reveal-group
                  className="m-0 grid grid-cols-1 gap-x-gutter gap-y-6 sm:grid-cols-3"
                >
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      data-reveal
                      className="flex flex-col-reverse border-t border-line pt-4"
                    >
                      <dt className="mt-2 text-s text-muted">{metric.label}</dt>
                      <dd className="m-0 text-l-display font-semibold leading-[1] tracking-[-0.03em] text-ink tabular-nums">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </Block>

          {/* Next / paired project */}
          {nextStudy ? (
            <nav aria-label={nextStudy.label} className="nw-grid">
              <div className="col-span-full border-t border-line py-2">
                <Link
                  href={`/work/${nextStudy.project.slug}`}
                  data-owl-watch
                  className="nw-wipe nw-wipe-bleed grid grid-cols-4 items-end gap-x-gutter gap-y-4 py-tight sm:grid-cols-6 sm:py-[calc(var(--gutter)*3)] lg:grid-cols-12 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent-text"
                >
                  <span className="col-span-full nw-wipe-muted font-mono text-xs-floor uppercase tracking-[0.06em] text-muted">
                    {nextStudy.label}
                  </span>
                  <span className="col-span-full text-xl-display font-semibold leading-[0.95] tracking-[-0.035em] text-current lg:col-span-8">
                    {nextStudy.project.shortTitle ?? nextStudy.project.title}
                  </span>
                  <span className="col-span-full flex items-baseline justify-between gap-4 lg:col-span-4 lg:justify-end">
                    <span className="nw-wipe-muted text-s text-muted">
                      {nextStudy.project.summary}
                    </span>
                    <span className="work-row-go text-m-display" aria-hidden="true">
                      &#x2192;
                    </span>
                  </span>
                </Link>
              </div>
            </nav>
          ) : null}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
