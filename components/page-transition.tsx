"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { easeInOutCubic } from "@/lib/perch";

const CLOSE_S = 0.22;
const OPEN_S = 0.28;
const SAFETY_OPEN_MS = 2500;

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();

  const containerRef = useRef<HTMLDivElement>(null);

  const busyRef = useRef(false);
  const closedRef = useRef(false);
  const modeRef = useRef<"idle" | "push" | "pop">("idle");
  const pendingHashRef = useRef("");
  const firstRenderRef = useRef(true);
  const lastPathnameRef = useRef(pathname);
  const safetyTimerRef = useRef<number | null>(null);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);

  const clearSafety = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const settle = useCallback(() => {
    if (containerRef.current) containerRef.current.style.pointerEvents = "none";
    busyRef.current = false;
    closedRef.current = false;
    modeRef.current = "idle";
  }, []);

  const openBars = useCallback(() => {
    clearSafety();
    activeTweenRef.current?.kill();
    const container = containerRef.current;
    if (!container) return settle();

    if (prefersReducedMotion()) {
      gsap.set(container.children, { scaleY: 0 });
      return settle();
    }

    activeTweenRef.current = gsap.to(container.children, {
      scaleY: 0,
      duration: OPEN_S,
      ease: easeInOutCubic,
      onComplete: settle,
    });
  }, [clearSafety, settle]);

  /** The bars are shut: reopen them even if the route change never lands. */
  const holdClosed = useCallback(() => {
    closedRef.current = true;
    clearSafety();
    safetyTimerRef.current = window.setTimeout(() => {
      if (closedRef.current) openBars();
    }, SAFETY_OPEN_MS);
  }, [clearSafety, openBars]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      if (prefersReducedMotion()) return;

      const target = e.target as Element | null;
      const anchor = target?.closest("a");
      if (
        !anchor ||
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-transition")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      // Skip external origins and same-page links: only a new pathname reopens the bars.
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

      const container = containerRef.current;
      if (!container) return;

      e.preventDefault(); // next/link sees defaultPrevented and stands down
      if (busyRef.current) return;

      busyRef.current = true;
      modeRef.current = "push";
      pendingHashRef.current = url.hash;

      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);

      container.style.pointerEvents = "auto";
      activeTweenRef.current?.kill();
      activeTweenRef.current = gsap.to(container.children, {
        scaleY: 1,
        duration: CLOSE_S,
        ease: easeInOutCubic,
        onComplete: () => {
          holdClosed();
          router.push(href, { scroll: false });
        },
      });
    };

    const onPopState = () => {
      modeRef.current = "pop";
      pendingHashRef.current = "";

      if (closedRef.current || busyRef.current) {
        openBars();
        return;
      }

      if (prefersReducedMotion()) return;
      if (window.location.pathname === lastPathnameRef.current) return;

      const container = containerRef.current;
      if (!container) return;

      gsap.set(container.children, { scaleY: 1 });
      holdClosed();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      clearSafety();
      activeTweenRef.current?.kill();
    };
  }, [router, clearSafety, openBars, holdClosed]);

  useEffect(() => {
    lastPathnameRef.current = pathname;

    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }

    const wasPush = modeRef.current === "push";
    const hash = pendingHashRef.current;
    pendingHashRef.current = "";

    if (wasPush) {
      // Raw, not percent-decoded: section ids are ASCII, and decoding throws on a malformed hash.
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }

    if (closedRef.current) {
      const raf = window.requestAnimationFrame(() => {
        openBars();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    modeRef.current = "idle";
    busyRef.current = false;
  }, [pathname, openBars]);

  return (
    <div ref={containerRef} className="nw-blink-bars" aria-hidden="true">
      <div className="nw-blink-bar nw-blink-bar-top" />
      <div className="nw-blink-bar nw-blink-bar-bottom" />
    </div>
  );
}
