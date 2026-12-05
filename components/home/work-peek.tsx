"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { clamp } from "@/lib/perch";

export function WorkPeek({ listId }: { listId: string }) {
  const pathname = usePathname();
  const peekRef = useRef<HTMLDivElement>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Never let a preview survive a route transition.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const peek = peekRef.current;
    const list = document.getElementById(listId);
    if (!peek || !list) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const reduced = prefersReducedMotion();
    gsap.set(peek, { xPercent: 0, yPercent: -50 });

    const duration = reduced ? 0 : 0.32;
    const quickY = gsap.quickTo(peek, "y", { duration, ease: "power3.out" });

    let visible = false;
    let lastScrollAt = 0;

    const close = () => {
      visible = false;
      setOpen(false);
    };

    const computeAnchor = (row: HTMLElement): { x: number; y: number } | null => {
      if (window.innerWidth < 1024) return null;

      const listRect = list.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const peekRect = peek.getBoundingClientRect();
      const boxW = peekRect.width || Math.min(window.innerWidth * 0.2, 280);
      const boxH = peekRect.height || (boxW * 10) / 16;

      // Measure the rightmost edge of every description cell so the preview never covers any row text.
      let maxDescRight = 0;
      for (const el of list.querySelectorAll<HTMLElement>(".work-row-w")) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > maxDescRight) {
          maxDescRight = r.right;
        }
      }
      if (maxDescRight === 0) return null;

      const minX = maxDescRight + 16;
      const maxX = listRect.right - boxW;
      if (minX > maxX) return null;

      // Prefer sitting just left of the arrow column when there is room, else over the arrow column.
      let minArrowLeft = listRect.right;
      for (const el of list.querySelectorAll<HTMLElement>(".work-row-go")) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.left < minArrowLeft) {
          minArrowLeft = r.left;
        }
      }
      const preferredX = minArrowLeft - boxW - 16;
      const x = clamp(preferredX, minX, maxX);

      // Anchor vertically centred on the hovered row, clamped inside the list band and below the header.
      const header = document.querySelector<HTMLElement>(".site-header");
      const headerBottom = header ? header.getBoundingClientRect().bottom : 76;
      const rowCenterY = rowRect.top + rowRect.height / 2;
      const minY = Math.max(listRect.top + boxH / 2, headerBottom + 12 + boxH / 2);
      const maxY = Math.min(listRect.bottom - boxH / 2, window.innerHeight - 16 - boxH / 2);
      const y = minY <= maxY ? clamp(rowCenterY, minY, maxY) : rowCenterY;

      return { x, y };
    };

    const showForRow = (row: HTMLElement, src: string, e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (performance.now() - lastScrollAt < 150) return;

      const coords = computeAnchor(row);
      if (!coords) {
        close();
        return;
      }

      if (!visible) {
        gsap.set(peek, { x: coords.x, y: coords.y });
      } else {
        gsap.set(peek, { x: coords.x });
        quickY(coords.y);
      }

      visible = true;
      setActiveSrc(src);
      setOpen(true);
    };

    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-peek-src]"));
    const cleanups: Array<() => void> = [];

    for (const row of rows) {
      const src = row.dataset.peekSrc;
      if (!src) continue;

      const onEnter = (e: PointerEvent) => showForRow(row, src, e);
      const onMove = (e: PointerEvent) => {
        if (!visible) showForRow(row, src, e);
      };

      row.addEventListener("pointerenter", onEnter);
      row.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => {
        row.removeEventListener("pointerenter", onEnter);
        row.removeEventListener("pointermove", onMove);
      });
    }

    const onScroll = () => {
      lastScrollAt = performance.now();
      if (visible) close();
    };

    const onResize = () => {
      if (visible) close();
    };

    const onVisibility = () => {
      if (document.hidden) close();
    };

    list.addEventListener("pointerleave", close);
    list.addEventListener("click", close);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("blur", close);
    window.addEventListener("pageshow", close);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      list.removeEventListener("pointerleave", close);
      list.removeEventListener("click", close);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("blur", close);
      window.removeEventListener("pageshow", close);
      document.removeEventListener("visibilitychange", onVisibility);
      for (const off of cleanups) off();
    };
  }, [listId]);

  return (
    <div ref={peekRef} className="work-peek" data-open={open ? "true" : "false"} aria-hidden="true">
      <div className="work-peek-frame">
        {activeSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={activeSrc} alt="" className="work-peek-img" />
        ) : null}
      </div>
    </div>
  );
}
