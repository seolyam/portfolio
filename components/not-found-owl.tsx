"use client";

import { useEffect, useId, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { OWL_EYES, OWL_LIDS, OWL_PATHS, OWL_VIEWBOX } from "@/lib/owl";
import { getTheme } from "@/lib/theme";

export function NotFoundOwl({ className }: { className?: string }) {
  const rawId = useId();
  const uid = `nf-owl-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const leftClipId = `${uid}-l`;
  const rightClipId = `${uid}-r`;

  const lidLeftRef = useRef<SVGPolygonElement>(null);
  const lidRightRef = useRef<SVGPolygonElement>(null);
  const pupilLeftRef = useRef<SVGCircleElement>(null);
  const pupilRightRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const lidL = lidLeftRef.current;
    const lidR = lidRightRef.current;
    const pupilL = pupilLeftRef.current;
    const pupilR = pupilRightRef.current;
    if (!lidL || !lidR || !pupilL || !pupilR) return;

    let currentTheme = getTheme();
    const reduced = prefersReducedMotion();
    let tl: gsap.core.Timeline | null = null;

    if (reduced) {
      gsap.set(lidL, { attr: { points: OWL_LIDS[currentTheme].left } });
      gsap.set(lidR, { attr: { points: OWL_LIDS[currentTheme].right } });
      gsap.set([pupilL, pupilR], { x: 0, y: 0 });
    } else {
      // The owl keeps looking around for the missing page: one glance left-right-centre, then a
      // pause, forever. Only the pupils loop, so theme changes can still retarget the lids.
      const glance = gsap
        .timeline({ repeat: -1, repeatDelay: 2.6 })
        .to([pupilL, pupilR], { x: -3.5, duration: 0.3, ease: "power2.inOut" })
        .to([pupilL, pupilR], { x: 3.5, duration: 0.35, ease: "power2.inOut" }, "+=0.05")
        .to([pupilL, pupilR], { x: 0, duration: 0.25, ease: "power2.out" }, "+=0.03");

      tl = gsap
        .timeline()
        .to(lidL, { attr: { points: OWL_LIDS[currentTheme].left }, duration: 0.5, ease: "power3.out" }, 0.15)
        .to(lidR, { attr: { points: OWL_LIDS[currentTheme].right }, duration: 0.5, ease: "power3.out" }, 0.15)
        .add(glance, 0.65);
    }

    const observer = new MutationObserver(() => {
      const next = getTheme();
      if (next === currentTheme) return;
      currentTheme = next;
      if (reduced) {
        gsap.set(lidL, { attr: { points: OWL_LIDS[next].left } });
        gsap.set(lidR, { attr: { points: OWL_LIDS[next].right } });
      } else {
        gsap.to(lidL, { attr: { points: OWL_LIDS[next].left }, duration: 0.65, ease: "power3.inOut", overwrite: "auto" });
        gsap.to(lidR, { attr: { points: OWL_LIDS[next].right }, duration: 0.65, ease: "power3.inOut", overwrite: "auto" });
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      observer.disconnect();
      tl?.kill();
    };
  }, []);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={OWL_VIEWBOX}
      className={className ? `owl-svg ${className}` : "owl-svg"}
      role="img"
      aria-label="Lhiam Lingco owl mark looking around"
      focusable="false"
    >
      <title>Lhiam Lingco owl mark looking around</title>
      <defs>
        <clipPath id={leftClipId}>
          <polygon ref={lidLeftRef} points={OWL_LIDS.closed.left} />
        </clipPath>
        <clipPath id={rightClipId}>
          <polygon ref={lidRightRef} points={OWL_LIDS.closed.right} />
        </clipPath>
      </defs>

      <g className="owl-v">
        <path d={OWL_PATHS.arm} />
        <path d={OWL_PATHS.arm} transform="translate(200,0) scale(-1,1)" />
        <path d={OWL_PATHS.beak} />
      </g>

      <g className="owl-eyes">
        <g clipPath={`url(#${leftClipId})`}>
          <circle cx={OWL_EYES.left.cx} cy={OWL_EYES.left.cy} r={OWL_EYES.left.r} />
          <circle
            ref={pupilLeftRef}
            className="owl-pupil"
            cx={OWL_EYES.left.pupil.cx}
            cy={OWL_EYES.left.pupil.cy}
            r={OWL_EYES.left.pupil.r}
          />
        </g>
        <g clipPath={`url(#${rightClipId})`}>
          <circle cx={OWL_EYES.right.cx} cy={OWL_EYES.right.cy} r={OWL_EYES.right.r} />
          <circle
            ref={pupilRightRef}
            className="owl-pupil"
            cx={OWL_EYES.right.pupil.cx}
            cy={OWL_EYES.right.pupil.cy}
            r={OWL_EYES.right.pupil.r}
          />
        </g>
      </g>
    </svg>
  );
}
