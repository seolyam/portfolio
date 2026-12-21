import type { Metadata } from "next";
import { AskForm } from "@/components/ask/ask-form";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ask",
  description: "Ask about Lhiam Lingco's work. An AI model answers from this site's own case studies and record only.",
  alternates: { canonical: "/ask" },
};

export default function AskPage() {
  return (
    <>
      <main id="main" className="nw-grid content-start gap-y-10 pt-28 pb-normal sm:pt-36">
        <div className="col-span-full lg:col-start-1 lg:col-end-9">
          <h1 className="nw-section-title m-0 text-xl-display">Ask about my work.</h1>
          <p className="mt-8 mb-0 max-w-[48ch] text-m-display leading-[1.35] tracking-[-0.01em] text-muted">
            An AI model answers from this site&rsquo;s own case studies and record, and says so when it
            doesn&rsquo;t know. For anything else, email{" "}
            <a href={`mailto:${site.email}`} className="nw-inline-link text-ink">
              {site.email}
            </a>
            .
          </p>
        </div>
        <div className="col-span-full lg:col-start-1 lg:col-end-9">
          <AskForm />
          <p className="mt-6 mb-0 font-mono text-xs-floor uppercase tracking-[0.06em] text-muted">
            Gemini · grounded in this site · can still be wrong
          </p>
        </div>
      </main>
      <SiteFooter id="contact" />
    </>
  );
}
