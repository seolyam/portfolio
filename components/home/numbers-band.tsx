"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { formatFigure, parseFigure, prefersReducedMotion } from "@/lib/motion";

type HighlightNumber = {
  value: string;
  label: string;
  source: string;
  accent?: boolean;
};

const numbers: HighlightNumber[] = [
  {
    value: "3M+",
    label: "users on a platform I tested and shipped features for",
    source: "Umamin · QA, contributor",
  },
  {
    value: "1,000+",
    label: "concurrent players running an overlay I co-maintain",
    source: "Eclipse · C++",
  },
  {
    value: "550+",
    label: "chapter members on the platform I led",
    source: "GDGoC USLS · lead developer",
  },
  {
    value: "0",
    label: "prices changed by prompt injection across the AI evals",
    source: "Art N Me · AI intake",
    accent: true,
  },
];

export function NumbersBand() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const valueEls = Array.from(section.querySelectorAll<HTMLElement>("[data-count-value]"));
    if (valueEls.length === 0) return;

    const tweens: gsap.core.Tween[] = [];

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);

          for (const el of valueEls) {
            const raw = el.dataset.countValue ?? "";
            const figure = parseFigure(raw);
            if (!figure || figure.to === 0) continue;

            const counter = { value: 0 };
            el.textContent = formatFigure(0, figure);
            const tween = gsap.to(counter, {
              value: figure.to,
              duration: 1.4,
              ease: "expo.out",
              onUpdate: () => {
                el.textContent = formatFigure(counter.value, figure);
              },
              onComplete: () => {
                el.textContent = raw;
              },
            });
            tweens.push(tween);
          }
        }
      },
      { threshold: 0.3 },
    );

    io.observe(section);

    return () => {
      io.disconnect();
      for (const tween of tweens) {
        tween.kill();
      }
      for (const el of valueEls) {
        if (el.dataset.countValue) {
          el.textContent = el.dataset.countValue;
        }
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="By the numbers"
      data-reveal-group
      className="nw-grid gap-y-8 pt-[calc(var(--gutter)*3)] pb-[calc(var(--gutter)*1)] sm:gap-y-10"
    >
      {numbers.map((item) => (
        <div
          key={item.source}
          data-reveal
          className="col-span-2 border-t border-line pt-5 sm:col-span-3 lg:col-span-3"
        >
          <p
            data-count-value={item.value}
            className={`m-0 font-semibold leading-[0.9] tracking-[-0.05em] tabular-nums text-[clamp(2.25rem,1.5rem+4.8vw,7.5rem)] ${
              item.accent ? "text-accent-text" : "text-ink"
            }`}
          >
            {item.value}
          </p>
          <p className="mt-3 mb-0 max-w-[26ch] text-xs-floor leading-[1.45] text-ink sm:mt-4 sm:text-s">
            {item.label}
          </p>
          <p className="mt-2.5 mb-0 font-mono text-xs-floor tracking-[-0.02em] text-muted sm:tracking-[0.02em]">
            {item.source}
          </p>
        </div>
      ))}
    </section>
  );
}
