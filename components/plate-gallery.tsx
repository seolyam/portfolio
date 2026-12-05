"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { checker } from "@/lib/motion";
import type { Plate } from "@/lib/projects";

/** Seconds each figure holds before the slideshow turns to the next. */
const HOLD = 6;
/** Squares across the board a figure breaks into, as on a chessboard. */
const FILES = 8;

/**
 * Cuts the outgoing picture into a board of squares laid exactly over it: each square
 * shows its own patch of the image, sized and offset like the img's object-cover/top.
 */
function cut(layer: HTMLElement, img: HTMLImageElement, forward: boolean) {
  const w = layer.offsetWidth;
  const h = layer.offsetHeight;
  const size = w / FILES;
  const rows = Math.ceil(h / size);
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const bw = img.naturalWidth * scale;
  const bh = img.naturalHeight * scale;
  const left = (w - bw) / 2;
  // Forward clears from the top-left corner; back from the bottom-right.
  const origin = forward ? { row: 0, col: 0 } : { row: rows - 1, col: FILES - 1 };

  const tiles = checker(FILES, rows, origin).map(({ row, col, dark, distance }) => {
    const tile = document.createElement("span");
    tile.className = "plate-tile";
    if (dark) tile.dataset.dark = "";
    tile.dataset.distance = String(distance);
    Object.assign(tile.style, {
      left: `${col * size}px`,
      top: `${row * size}px`,
      // Half a pixel of overlap so no seam of the next picture shows between squares.
      width: `${size + 0.5}px`,
      height: `${size + 0.5}px`,
      backgroundImage: `url("${img.currentSrc || img.src}")`,
      backgroundSize: `${bw}px ${bh}px`,
      backgroundPosition: `${left - col * size}px ${-row * size}px`,
    });
    return tile;
  });
  layer.replaceChildren(...tiles);
  return tiles;
}

/**
 * Several plates as one figure. Each turn plays like the opening board: the old picture
 * breaks into squares that lift away, light then dark, over the next. It advances on its
 * own while in view, pauses under the pointer or keyboard focus, and can be stopped.
 */
export function PlateGallery({
  plates,
  index,
  title,
}: {
  plates: Plate[];
  index: string;
  title: string;
}) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const turn = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = figure.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => void turn.current?.kill(), []);

  const autoplay = !reduced;
  const paused = !inView || stopped;

  function show(next: number, forward: boolean) {
    if (next === active) return;
    // A turn still playing finishes at once, so the board is always cut from what shows.
    turn.current?.progress(1);
    const board = layer.current;
    const img = imgs.current[active];
    if (board && img?.complete && img.naturalWidth && !reduced) {
      const tiles = cut(board, img, forward);
      const lift = {
        opacity: 0,
        scale: 0.9,
        duration: 0.38,
        ease: "power2.in",
        stagger: (_: number, tile: HTMLElement) => Number(tile.dataset.distance) * 0.045,
      };
      turn.current = gsap
        .timeline({ onComplete: () => board.replaceChildren() })
        .to(tiles.filter((tile) => !("dark" in tile.dataset)), lift, 0)
        .to(tiles.filter((tile) => "dark" in tile.dataset), lift, 0.22);
    }
    setActive(next);
  }

  return (
    <figure
      ref={figure}
      aria-label={`${title}, ${plates.length} figures`}
      data-paused={paused || undefined}
      className="plate-gallery"
    >
      <div
        data-motion="plate"
        className="plate relative aspect-[16/10] overflow-hidden border border-hairline bg-stone"
      >
        <div data-plate-inner className="absolute inset-x-0 -inset-y-[5%]">
          {plates.map((plate, i) => (
            <Image
              key={plate.src}
              ref={(el) => {
                imgs.current[i] = el;
              }}
              src={plate.src}
              alt={plate.alt}
              fill
              sizes="(min-width: 1200px) 560px, (min-width: 768px) 50vw, 100vw"
              className={`object-cover object-top ${i === active ? "" : "invisible"}`}
            />
          ))}
          <div ref={layer} aria-hidden className="plate-tiles absolute inset-0" />
        </div>
      </div>

      <figcaption className="mt-3 flex items-start justify-between gap-4 font-mono text-[11px] tracking-[0.06em] text-ink-muted">
        <span className="shrink-0">
          Fig. {index}
          {String.fromCharCode(97 + active)}
        </span>
        <ol className="flex flex-wrap justify-end gap-x-4 gap-y-2">
          {plates.map((plate, i) => (
            <li key={plate.src}>
              <button
                type="button"
                aria-label={`Show ${plate.label}`}
                aria-current={i === active || undefined}
                onClick={() => show(i, i > active)}
                className={`relative cursor-pointer pb-1.5 transition-colors duration-200 hover:text-ink ${
                  i === active ? "text-ink" : ""
                }`}
              >
                <span aria-hidden className="mr-1.5 opacity-60">
                  {String.fromCharCode(97 + i)}
                </span>
                {plate.label}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-hairline">
                  {i === active &&
                    (autoplay ? (
                      <span
                        key={active}
                        className="plate-progress absolute inset-0 bg-ink"
                        style={{ animationDuration: `${HOLD}s` }}
                        onAnimationEnd={() => show((active + 1) % plates.length, true)}
                      />
                    ) : (
                      <span className="absolute inset-0 bg-ink" />
                    ))}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {autoplay && (
          <button
            type="button"
            onClick={() => setStopped((s) => !s)}
            aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
            className="shrink-0 cursor-pointer pt-px transition-colors duration-200 hover:text-ink"
          >
            {stopped ? (
              <Play aria-hidden className="size-3" strokeWidth={1.5} />
            ) : (
              <Pause aria-hidden className="size-3" strokeWidth={1.5} />
            )}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
