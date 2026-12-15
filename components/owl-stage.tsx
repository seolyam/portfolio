"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  BLINK_CLOSE_S,
  BLINK_OPEN_S,
  GLANCE_FIRST_MS,
  GLANCE_HOLD_S,
  GLANCE_MAX_OFFSET,
  GLANCE_MOVE_S,
  LID_CLOSED_Y,
  nextBlinkDelay,
  nextGlanceDelay,
  nextGlanceTarget,
  PUPIL_DILATE_SCALE,
} from "@/lib/blink";
import { gsap } from "@/lib/gsap";
import { selectIntroTiming } from "@/lib/intro";
import { prefersReducedMotion } from "@/lib/motion";
import { OWL_EYES, OWL_LIDS, OWL_PATHS, OWL_VIEWBOX } from "@/lib/owl";
import {
  heroRectAtScroll,
  interpolateRect,
  perchProgress,
  pupilOffset,
  type SlotRect,
  type StagePose,
} from "@/lib/perch";
import { getTheme, INTRO_SEEN_KEY } from "@/lib/theme";

const ASPECT = 124 / 184;

function syncPerchState(perched: boolean) {
  document.documentElement.dataset.perch = perched ? "header" : "hero";
  const brand = document.querySelector<HTMLElement>(".site-header-brand");
  if (!brand) return;
  if (perched) {
    brand.removeAttribute("inert");
  } else {
    brand.setAttribute("inert", "");
  }
}

export function OwlStage() {
  const pathname = usePathname();

  const curtainRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lidLeftRef = useRef<SVGPolygonElement>(null);
  const lidRightRef = useRef<SVGPolygonElement>(null);
  const revLeftRef = useRef<SVGRectElement>(null);
  const revRightRef = useRef<SVGRectElement>(null);
  const beakRef = useRef<SVGPathElement>(null);
  const pupilLeftRef = useRef<SVGCircleElement>(null);
  const pupilRightRef = useRef<SVGCircleElement>(null);

  const heroDocRectRef = useRef<SlotRect | null>(null);
  const headerRectRef = useRef<SlotRect | null>(null);
  const poseRef = useRef<StagePose>({ x: 0, y: 0, width: 44 });
  const introRunningRef = useRef(false);
  const reducedRef = useRef(false);
  const dirtyRef = useRef(true);
  const lastScrollYRef = useRef(-1);
  const lastScrollXRef = useRef(-1);
  const glowProxyRef = useRef({ value: 0 });

  // One persistent setup: gsap.ticker, idle blink, pupil tracking, theme observer, visibility pause.
  useEffect(() => {
    const stage = stageRef.current;
    const curtain = curtainRef.current;
    const lidL = lidLeftRef.current;
    const lidR = lidRightRef.current;
    const revL = revLeftRef.current;
    const revR = revRightRef.current;
    const beak = beakRef.current;
    const pupilL = pupilLeftRef.current;
    const pupilR = pupilRightRef.current;
    if (!stage || !curtain || !lidL || !lidR || !revL || !revR || !beak || !pupilL || !pupilR) {
      return;
    }

    const reduced = prefersReducedMotion();
    reducedRef.current = reduced;

    const initialTheme = getTheme();
    glowProxyRef.current.value = initialTheme === "night" ? 1 : 0;
    gsap.set(lidL, { attr: { points: OWL_LIDS[initialTheme].left } });
    gsap.set(lidR, { attr: { points: OWL_LIDS[initialTheme].right } });

    const measure = () => {
      const headerSlot = document.querySelector<HTMLElement>('[data-owl-slot="header"]');
      const heroSlot = document.querySelector<HTMLElement>('[data-owl-slot="hero"]');

      if (headerSlot) {
        const r = headerSlot.getBoundingClientRect();
        if (r.width > 0) {
          headerRectRef.current = { left: r.left, top: r.top, width: r.width };
        }
      } else {
        headerRectRef.current = null;
      }

      if (heroSlot) {
        const r = heroSlot.getBoundingClientRect();
        if (r.width > 0) {
          heroDocRectRef.current = {
            left: r.left + window.scrollX,
            top: r.top + window.scrollY,
            width: r.width,
          };
        }
      } else {
        heroDocRectRef.current = null;
      }
    };

    const place = (force = false) => {
      if (introRunningRef.current) return;
      const sy = window.scrollY;
      const sx = window.scrollX;
      if (!force && !dirtyRef.current && sy === lastScrollYRef.current && sx === lastScrollXRef.current) {
        return;
      }
      dirtyRef.current = false;
      lastScrollYRef.current = sy;
      lastScrollXRef.current = sx;

      const heroDoc = heroDocRectRef.current;
      const header = headerRectRef.current;

      if (heroDoc && header) {
        const p = perchProgress(sy, window.innerHeight);
        const heroNow = heroRectAtScroll(heroDoc, sy, sx);
        const pose = interpolateRect(heroNow, header, p, reducedRef.current);
        poseRef.current = pose;
        gsap.set(stage, { x: pose.x, y: pose.y, width: pose.width });
        syncPerchState(p >= 1);
      } else if (header) {
        const pose: StagePose = { x: header.left, y: header.top, width: header.width };
        poseRef.current = pose;
        gsap.set(stage, { x: pose.x, y: pose.y, width: pose.width });
        syncPerchState(true);
      }

      if (stage.dataset.ready !== "true") {
        stage.dataset.ready = "true";
        document.documentElement.classList.add("owl-active");
      }
    };

    let scrollRaf: number | null = null;
    const onScroll = () => {
      if (scrollRaf !== null) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = null;
        place(false);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      measure();
      dirtyRef.current = true;
      place(true);
    };
    window.addEventListener("resize", onResize, { passive: true });

    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (cancelled) return;
        measure();
        dirtyRef.current = true;
        place(true);
      });
    }

    // Idle blink (9-14 s), paused during intro and when tab is hidden.
    let blinkTimer: number | null = null;
    let blinkTl: gsap.core.Timeline | null = null;

    const clearBlink = () => {
      if (blinkTimer !== null) {
        window.clearTimeout(blinkTimer);
        blinkTimer = null;
      }
    };

    const scheduleBlink = () => {
      clearBlink();
      if (reducedRef.current || document.hidden) return;
      blinkTimer = window.setTimeout(() => {
        blinkTimer = null;
        if (!introRunningRef.current && !document.hidden && !reducedRef.current) {
          blinkTl?.kill();
          blinkTl = gsap
            .timeline()
            .to([lidL, lidR], { y: LID_CLOSED_Y, duration: BLINK_CLOSE_S, ease: "power2.in" })
            .to([lidL, lidR], { y: 0, duration: BLINK_OPEN_S, ease: "power2.out" });
        }
        scheduleBlink();
      }, nextBlinkDelay());
    };

    // Idle glance (4-6 s while pointer is still), paused during intro, tab hide, and reduced motion.
    let glanceTimer: number | null = null;
    let glanceTl: gsap.core.Timeline | null = null;
    const restPupil = { x: 0, y: 0 };

    const clearGlance = () => {
      if (glanceTimer !== null) {
        window.clearTimeout(glanceTimer);
        glanceTimer = null;
      }
    };

    const scheduleGlance = (delay = nextGlanceDelay()) => {
      clearGlance();
      if (reducedRef.current || document.hidden) return;
      glanceTimer = window.setTimeout(() => {
        glanceTimer = null;
        if (!introRunningRef.current && !document.hidden && !reducedRef.current) {
          const target = nextGlanceTarget(GLANCE_MAX_OFFSET);
          glanceTl?.kill();
          glanceTl = gsap
            .timeline({
              onComplete: () => {
                glanceTl = null;
                scheduleGlance();
              },
            })
            .to([pupilL, pupilR], {
              x: target.x,
              y: target.y,
              duration: GLANCE_MOVE_S,
              ease: "power2.inOut",
            })
            .to(
              [pupilL, pupilR],
              {
                x: restPupil.x,
                y: restPupil.y,
                duration: GLANCE_MOVE_S,
                ease: "power2.inOut",
              },
              `+=${GLANCE_HOLD_S}`,
            );
        } else {
          scheduleGlance();
        }
      }, delay);
    };

    const onVisibility = () => {
      if (document.hidden) {
        clearBlink();
        clearGlance();
        if (blinkTl) {
          blinkTl.kill();
          blinkTl = null;
          if (!introRunningRef.current) {
            gsap.set([lidL, lidR], { y: 0 });
          }
        }
        if (glanceTl) {
          glanceTl.kill();
          glanceTl = null;
          if (!introRunningRef.current) {
            gsap.set([pupilL, pupilR], { x: restPupil.x, y: restPupil.y });
          }
        }
      } else {
        scheduleBlink();
        scheduleGlance();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Fine-pointer pupil tracking (max GLANCE_MAX_OFFSET units), keeps priority over idle glance.
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let removePointer: (() => void) | null = null;
    if (finePointer && !reduced) {
      const lx = gsap.quickTo(pupilL, "x", { duration: 0.4, ease: "power2.out" });
      const ly = gsap.quickTo(pupilL, "y", { duration: 0.4, ease: "power2.out" });
      const rx = gsap.quickTo(pupilR, "x", { duration: 0.4, ease: "power2.out" });
      const ry = gsap.quickTo(pupilR, "y", { duration: 0.4, ease: "power2.out" });

      const onPointerMove = (e: PointerEvent) => {
        if (introRunningRef.current || document.hidden) return;
        if (glanceTl) {
          glanceTl.kill();
          glanceTl = null;
        }
        const pose = poseRef.current;
        const cx = pose.x + pose.width / 2;
        const cy = pose.y + (pose.width * ASPECT) / 2;
        const offset = pupilOffset(e.clientX, e.clientY, cx, cy, GLANCE_MAX_OFFSET);
        restPupil.x = offset.x;
        restPupil.y = offset.y;
        lx(offset.x);
        ly(offset.y);
        rx(offset.x);
        ry(offset.y);
        scheduleGlance();
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      removePointer = () => window.removeEventListener("pointermove", onPointerMove);
    }

    // Watched elements ([data-owl-watch], the work rows): pupils dilate while one is hovered or
    // focused. Keyboard focus also turns the gaze to it, since no pointer is there to follow.
    let watched: Element | null = null;
    const watchTarget = (node: EventTarget | null) =>
      node instanceof Element ? node.closest("[data-owl-watch]") : null;
    const setWatched = (next: Element | null, aim: boolean) => {
      if (next === watched || introRunningRef.current || reducedRef.current) return;
      watched = next;
      gsap.to([pupilL, pupilR], {
        scale: next ? PUPIL_DILATE_SCALE : 1,
        transformOrigin: "50% 50%",
        duration: 0.3,
        ease: "power2.out",
        overwrite: "auto",
      });
      if (next && aim) {
        glanceTl?.kill();
        glanceTl = null;
        const rect = next.getBoundingClientRect();
        const pose = poseRef.current;
        const offset = pupilOffset(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          pose.x + pose.width / 2,
          pose.y + (pose.width * ASPECT) / 2,
          GLANCE_MAX_OFFSET,
        );
        restPupil.x = offset.x;
        restPupil.y = offset.y;
        gsap.to([pupilL, pupilR], { x: offset.x, y: offset.y, duration: 0.4, ease: "power2.out" });
        scheduleGlance();
      }
    };
    const onWatchOver = (e: PointerEvent) => setWatched(watchTarget(e.target), false);
    const onWatchFocus = (e: FocusEvent) => setWatched(watchTarget(e.target), true);
    const onWatchBlur = (e: FocusEvent) => {
      if (!watchTarget(e.relatedTarget)) setWatched(null, false);
    };
    document.addEventListener("pointerover", onWatchOver, { passive: true });
    document.addEventListener("focusin", onWatchFocus);
    document.addEventListener("focusout", onWatchBlur);
    const removeWatch = () => {
      document.removeEventListener("pointerover", onWatchOver);
      document.removeEventListener("focusin", onWatchFocus);
      document.removeEventListener("focusout", onWatchBlur);
    };

    // Theme observer: glide lids in 0.65 s (power3.inOut) and cross-fade V glow.
    let lastTheme = initialTheme;
    const themeObserver = new MutationObserver(() => {
      const next = getTheme();
      if (next === lastTheme) return;
      lastTheme = next;
      if (introRunningRef.current) return;

      const targetGlow = next === "night" ? 1 : 0;
      if (reducedRef.current) {
        gsap.set(lidL, { attr: { points: OWL_LIDS[next].left } });
        gsap.set(lidR, { attr: { points: OWL_LIDS[next].right } });
        glowProxyRef.current.value = targetGlow;
        stage.style.removeProperty("--glow-strength");
        return;
      }

      gsap.to(lidL, {
        attr: { points: OWL_LIDS[next].left },
        duration: 0.65,
        ease: "power3.inOut",
        overwrite: "auto",
      });
      gsap.to(lidR, {
        attr: { points: OWL_LIDS[next].right },
        duration: 0.65,
        ease: "power3.inOut",
        overwrite: "auto",
      });
      stage.dataset.glow = "true";
      gsap.to(glowProxyRef.current, {
        value: targetGlow,
        duration: 0.65,
        ease: "power3.inOut",
        overwrite: true,
        onUpdate: () => {
          stage.style.setProperty("--glow-strength", String(glowProxyRef.current.value));
        },
        onComplete: () => {
          stage.style.removeProperty("--glow-strength");
          delete stage.dataset.glow;
        },
      });
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Intro (first visit only, home only, motion allowed).
    let introTl: gsap.core.Timeline | null = null;
    let landingTl: gsap.core.Timeline | null = null;

    const shouldRunIntro = (() => {
      if (reduced) return false;
      if (!document.documentElement.classList.contains("intro")) return false;
      try {
        if (sessionStorage.getItem(INTRO_SEEN_KEY)) return false;
      } catch {
        return false;
      }
      return window.location.pathname === "/" || window.location.pathname === "";
    })();

    measure();

    if (shouldRunIntro) {
      introRunningRef.current = true;
      syncPerchState(false);
      document.documentElement.classList.add("intro-js");
      window.scrollTo({ top: 0, behavior: "instant" });

      const timing = selectIntroTiming(window.innerWidth, navigator.hardwareConcurrency);
      const w = Math.min(window.innerWidth * 0.56, 520);
      const startX = (window.innerWidth - w) / 2;
      const startY = (window.innerHeight - w * ASPECT) / 2;
      const r0 = OWL_EYES.left.pupil.r;

      poseRef.current = { x: startX, y: startY, width: w };
      gsap.set(curtain, { clipPath: "inset(0 0 0% 0)" });
      gsap.set(stage, {
        x: startX,
        y: startY,
        width: w,
        "--glow-strength": 0,
        "--eye": "#f0eee6",
        "--pupil": "#0e0e0d",
      });
      stage.dataset.ready = "true";
      stage.dataset.glow = "true";
      document.documentElement.classList.add("owl-active");

      gsap.set([lidL, lidR], { y: LID_CLOSED_Y });
      gsap.set(lidL, { attr: { points: OWL_LIDS.night.left } });
      gsap.set(lidR, { attr: { points: OWL_LIDS.night.right } });
      gsap.set(revL, { attr: { width: 0 } });
      gsap.set(revR, { attr: { x: 200, width: 0 } });
      gsap.set(beak, { opacity: 0, scale: 0.6, transformOrigin: "50% 30%" });
      gsap.set([pupilL, pupilR], { attr: { r: r0 * 1.35 } });

      introTl = gsap
        .timeline()
        .to([lidL, lidR], { y: 0, duration: timing.lidsDuration, ease: "power3.out" }, timing.lidsAt)
        .to(revL, { attr: { width: 100 }, duration: timing.vDuration, ease: "expo.out" }, timing.vAt)
        .to(
          revR,
          { attr: { x: 100, width: 100 }, duration: timing.vDuration, ease: "expo.out" },
          timing.vAt,
        )
        .to(
          beak,
          { opacity: 1, scale: 1, duration: timing.beakDuration, ease: "back.out(2)" },
          timing.beakAt,
        )
        .to(
          [pupilL, pupilR],
          { attr: { r: r0 * 0.8 }, duration: timing.pupilDuration, ease: "power2.out" },
          timing.pupilAt,
        )
        .to(stage, { "--glow-strength": 1.6, duration: timing.glowPeakDuration }, timing.glowPeakAt)
        .to(
          stage,
          { "--glow-strength": 1, duration: timing.glowSettleDuration },
          timing.glowSettleAt,
        );

      introTl.add(() => {
        measure();
        const k = getTheme();
        lastTheme = k;
        const heroDoc = heroDocRectRef.current;
        const target = heroDoc
          ? heroRectAtScroll(heroDoc, window.scrollY, window.scrollX)
          : headerRectRef.current ?? { left: startX, top: startY, width: w };

        landingTl = gsap
          .timeline({
            onComplete: () => {
              introRunningRef.current = false;
              glowProxyRef.current.value = k === "night" ? 1 : 0;
              document.documentElement.classList.remove("intro", "intro-js");
              delete stage.dataset.glow;
              gsap.set(stage, { clearProps: "--eye,--pupil,--glow-strength" });
              gsap.set(curtain, { clearProps: "clipPath" });
              try {
                sessionStorage.setItem(INTRO_SEEN_KEY, "1");
              } catch {}
              measure();
              dirtyRef.current = true;
              place(true);
              scheduleBlink();
              scheduleGlance(GLANCE_FIRST_MS);
            },
          })
          .to(
            stage,
            {
              x: target.left,
              y: target.top,
              width: target.width,
              duration: timing.flyDuration,
              ease: "expo.inOut",
            },
            0,
          )
          .to([pupilL, pupilR], { attr: { r: r0 }, duration: timing.pupilResetDuration }, 0)
          .to(
            curtain,
            { clipPath: "inset(0 0 100% 0)", duration: timing.curtainDuration, ease: "expo.inOut" },
            0,
          )
          .to(
            stage,
            {
              "--eye": k === "day" ? "#141413" : "#f0eee6",
              "--pupil": k === "day" ? "#faf8f5" : "#0e0e0d",
              "--glow-strength": k === "day" ? 0 : 1,
              duration: timing.themeDuration,
              ease: "none",
            },
            timing.themeAt,
          )
          .to(
            lidL,
            { attr: { points: OWL_LIDS[k].left }, duration: timing.themeDuration, ease: "power3.inOut" },
            timing.themeAt,
          )
          .to(
            lidR,
            { attr: { points: OWL_LIDS[k].right }, duration: timing.themeDuration, ease: "power3.inOut" },
            timing.themeAt,
          );
      }, timing.flyAt);
    } else {
      document.documentElement.classList.remove("intro", "intro-js");
      place(true);
      scheduleBlink();
      scheduleGlance(GLANCE_FIRST_MS);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      removePointer?.();
      removeWatch();
      themeObserver.disconnect();
      clearBlink();
      clearGlance();
      blinkTl?.kill();
      glanceTl?.kill();
      introTl?.kill();
      landingTl?.kill();
    };
  }, []);

  // Re-measure slots and observe ResizeObserver whenever route changes.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const headerSlot = document.querySelector<HTMLElement>('[data-owl-slot="header"]');
    const heroSlot = document.querySelector<HTMLElement>('[data-owl-slot="hero"]');

    const measureAndSync = () => {
      if (headerSlot) {
        const r = headerSlot.getBoundingClientRect();
        if (r.width > 0) {
          headerRectRef.current = { left: r.left, top: r.top, width: r.width };
        }
      }
      if (heroSlot) {
        const r = heroSlot.getBoundingClientRect();
        if (r.width > 0) {
          heroDocRectRef.current = {
            left: r.left + window.scrollX,
            top: r.top + window.scrollY,
            width: r.width,
          };
        }
      } else {
        heroDocRectRef.current = null;
      }

      dirtyRef.current = true;
      if (introRunningRef.current) return;

      const heroDoc = heroDocRectRef.current;
      const header = headerRectRef.current;
      if (heroDoc && header) {
        const p = perchProgress(window.scrollY, window.innerHeight);
        const heroNow = heroRectAtScroll(heroDoc, window.scrollY, window.scrollX);
        const pose = interpolateRect(heroNow, header, p, reducedRef.current);
        poseRef.current = pose;
        gsap.set(stage, { x: pose.x, y: pose.y, width: pose.width });
        syncPerchState(p >= 1);
      } else if (header) {
        const pose: StagePose = { x: header.left, y: header.top, width: header.width };
        poseRef.current = pose;
        gsap.set(stage, { x: pose.x, y: pose.y, width: pose.width });
        syncPerchState(true);
      }
    };

    measureAndSync();
    const raf = window.requestAnimationFrame(measureAndSync);

    const ro = new ResizeObserver(measureAndSync);
    if (headerSlot) ro.observe(headerSlot);
    if (heroSlot) ro.observe(heroSlot);
    ro.observe(document.documentElement);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [pathname]);

  return (
    <>
      <div ref={curtainRef} className="nw-intro-curtain" aria-hidden="true" />
      <div ref={stageRef} className="owl-stage" aria-hidden="true">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={OWL_VIEWBOX}
          className="owl-stage-svg"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <clipPath id="owl-stage-l">
              <polygon ref={lidLeftRef} points={OWL_LIDS.day.left} />
            </clipPath>
            <clipPath id="owl-stage-r">
              <polygon ref={lidRightRef} points={OWL_LIDS.day.right} />
            </clipPath>
            <mask id="owl-stage-m">
              <rect ref={revLeftRef} x="0" y="0" width="100" height="200" fill="#fff" />
              <rect ref={revRightRef} x="100" y="0" width="100" height="200" fill="#fff" />
            </mask>
          </defs>

          <g className="owl-stage-v">
            <g mask="url(#owl-stage-m)">
              <path d={OWL_PATHS.arm} />
              <path d={OWL_PATHS.arm} transform="translate(200,0) scale(-1,1)" />
            </g>
            <path ref={beakRef} d={OWL_PATHS.beak} />
          </g>

          <g className="owl-stage-eyes">
            <g clipPath="url(#owl-stage-l)">
              <circle cx={OWL_EYES.left.cx} cy={OWL_EYES.left.cy} r={OWL_EYES.left.r} />
              <circle
                ref={pupilLeftRef}
                className="owl-stage-pupil"
                cx={OWL_EYES.left.pupil.cx}
                cy={OWL_EYES.left.pupil.cy}
                r={OWL_EYES.left.pupil.r}
              />
            </g>
            <g clipPath="url(#owl-stage-r)">
              <circle cx={OWL_EYES.right.cx} cy={OWL_EYES.right.cy} r={OWL_EYES.right.r} />
              <circle
                ref={pupilRightRef}
                className="owl-stage-pupil"
                cx={OWL_EYES.right.pupil.cx}
                cy={OWL_EYES.right.pupil.cy}
                r={OWL_EYES.right.pupil.r}
              />
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}
