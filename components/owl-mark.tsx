import { useId } from "react";
import { OwlArms, OwlEyes, OwlLids } from "@/components/owl-parts";
import { OWL_PATHS, OWL_VIEWBOX } from "@/lib/owl";

export type OwlMarkProps = {
  className: string;
  /** Marks SSR hero/header copies so the fixed OwlStage hides them once hydrated. */
  ssrSlot?: "hero" | "header";
};

/** Decorative static mark. Draws both themes' eyes; CSS shows the current one before hydration. */
export function OwlMark({ className, ssrSlot }: OwlMarkProps) {
  const uid = `owl-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={OWL_VIEWBOX}
      className={`owl-svg ${className}`}
      aria-hidden="true"
      focusable="false"
      data-owl-ssr={ssrSlot}
    >
      <defs>
        <OwlLids uid={`${uid}-d`} state="day" />
        <OwlLids uid={`${uid}-n`} state="night" />
      </defs>

      <g className="owl-v">
        <OwlArms />
        <path d={OWL_PATHS.beak} />
      </g>

      <g className="owl-eyes">
        <g className="owl-eyes-day">
          <OwlEyes uid={`${uid}-d`} />
        </g>
        <g className="owl-eyes-night">
          <OwlEyes uid={`${uid}-n`} />
        </g>
      </g>
    </svg>
  );
}
