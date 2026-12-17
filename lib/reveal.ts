import { gsap } from "./gsap";
import { prefersReducedMotion } from "./motion";

export function isBelowFold(rectTop: number, viewportHeight: number): boolean {
  return rectTop >= viewportHeight;
}

/**
 * Observes [data-reveal] elements below the fold at load and lifts them once into view
 * (clip-path inset(100% 0 0 0) -> inset(0), y: 12 -> 0, 0.65 s expo.out, staggered 0.08 s).
 * Uses opacity: 0 before intersection so Chromium IntersectionObserver measures the full box
 * (clip-path inset(100%) shrinks the intersection rect to 0 height in Chromium), then
 * reveals via clip-path inset(100% 0 0 0) -> inset(0) on trigger.
 * Never hides elements above the fold, without JS, or under prefers-reduced-motion.
 */
export function observeReveals(root: ParentNode = document): () => void {
  if (typeof window === "undefined" || prefersReducedMotion()) {
    return () => {};
  }

  const all = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (all.length === 0) return () => {};

  const vh = window.innerHeight;
  const hidden: HTMLElement[] = [];

  for (const el of all) {
    if (el.dataset.revealed === "true") continue;
    const rect = el.getBoundingClientRect();
    if (isBelowFold(rect.top, vh)) {
      hidden.push(el);
    } else {
      el.dataset.revealed = "true";
    }
  }

  if (hidden.length === 0) return () => {};

  gsap.set(hidden, { opacity: 0 });

  const tweens: gsap.core.Tween[] = [];

  const revealBatch = (elements: HTMLElement[]) => {
    if (elements.length === 0) return;

    // Group elements by closest [data-reveal-group] so sibling groups stagger cleanly by 0.08 s.
    const groups = new Map<Element | null, HTMLElement[]>();
    for (const el of elements) {
      el.dataset.revealed = "true";
      const group = el.closest("[data-reveal-group]");
      const list = groups.get(group);
      if (list) {
        list.push(el);
      } else {
        groups.set(group, [el]);
      }
    }

    for (const batch of groups.values()) {
      const tween = gsap.fromTo(
        batch,
        {
          clipPath: "inset(100% 0% 0% 0%)",
          y: 12,
          opacity: 1,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "expo.out",
          stagger: 0.08,
          clearProps: "clipPath,transform,opacity",
        },
      );
      tweens.push(tween);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      const ready: HTMLElement[] = [];
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          io.unobserve(target);
          ready.push(target);
        }
      }
      if (ready.length > 0) {
        revealBatch(ready);
      }
    },
    { threshold: 0.1 },
  );

  for (const el of hidden) {
    io.observe(el);
  }

  return () => {
    io.disconnect();
    for (const tween of tweens) {
      tween.kill();
    }
    for (const el of hidden) {
      if (el.dataset.revealed !== "true") {
        gsap.set(el, { clearProps: "clipPath,transform,opacity" });
      }
    }
  };
}
