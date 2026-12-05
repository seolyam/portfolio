"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { clamp } from "@/lib/perch";

export function WorkPeek({ listId }: { listId: string }) {
  const peekRef = useRef<HTMLDivElement>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const peek = peekRef.current;
    const list = document.getElementById(listId);
    if (!peek || !list) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const reduced = prefersReducedMotion();
    gsap.set(peek, { xPercent: 0, yPercent: -100 });

    const duration = reduced ? 0 : 0.5;
    const quickX = gsap.quickTo(peek, "x", { duration, ease: "power3.out" });
    const quickY = gsap.quickTo(peek, "y", { duration, ease: "power3.out" });

    let visible = false;
    let boxW = Math.min(window.innerWidth * 0.28, 380);
    let boxH = (boxW * 10) / 16;

    const measure = () => {
      const rect = peek.getBoundingClientRect();
      boxW = rect.width || Math.min(window.innerWidth * 0.28, 380);
      boxH = rect.height || (boxW * 10) / 16;
    };
    measure();

    const computeCoords = (clientX: number, clientY: number) => {
      const x = clamp(clientX + 20, 16, Math.max(16, window.innerWidth - boxW - 16));
      const y = clamp(clientY - 20, boxH + 16, Math.max(boxH + 16, window.innerHeight - 16));
      return { x, y };
    };

    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-peek-src]"));
    const cleanups: Array<() => void> = [];

    for (const row of rows) {
      const src = row.dataset.peekSrc;
      if (!src) continue;

      const onEnter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        measure();
        const { x, y } = computeCoords(e.clientX, e.clientY);
        if (!visible) {
          gsap.set(peek, { x, y });
        } else {
          quickX(x);
          quickY(y);
        }
        visible = true;
        setActiveSrc(src);
        setOpen(true);
      };

      const onLeave = () => {
        visible = false;
        setOpen(false);
      };

      row.addEventListener("pointerenter", onEnter);
      row.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        row.removeEventListener("pointerenter", onEnter);
        row.removeEventListener("pointerleave", onLeave);
      });
    }

    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const { x, y } = computeCoords(e.clientX, e.clientY);
      quickX(x);
      quickY(y);
    };

    const onListLeave = () => {
      visible = false;
      setOpen(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    list.addEventListener("pointerleave", onListLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", measure);
      list.removeEventListener("pointerleave", onListLeave);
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
