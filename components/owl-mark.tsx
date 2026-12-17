import { useId } from "react";
import { OWL_EYES, OWL_LIDS, OWL_PATHS, OWL_VIEWBOX } from "@/lib/owl";

export type OwlMarkProps = {
  className?: string;
  /** Decorative by default (aria-hidden). Pass a title when the mark carries meaning. */
  title?: string;
  /** Renders lids fully lowered over the eyes (used on the 404 route). */
  closed?: boolean;
  /** Marks SSR hero/header copies so the fixed OwlStage hides them once hydrated. */
  ssrSlot?: "hero" | "header";
};

function EyeCircles({ leftClipId, rightClipId }: { leftClipId: string; rightClipId: string }) {
  return (
    <>
      <g clipPath={`url(#${leftClipId})`}>
        <circle cx={OWL_EYES.left.cx} cy={OWL_EYES.left.cy} r={OWL_EYES.left.r} />
        <circle
          className="owl-pupil"
          cx={OWL_EYES.left.pupil.cx}
          cy={OWL_EYES.left.pupil.cy}
          r={OWL_EYES.left.pupil.r}
        />
      </g>
      <g clipPath={`url(#${rightClipId})`}>
        <circle cx={OWL_EYES.right.cx} cy={OWL_EYES.right.cy} r={OWL_EYES.right.r} />
        <circle
          className="owl-pupil"
          cx={OWL_EYES.right.pupil.cx}
          cy={OWL_EYES.right.pupil.cy}
          r={OWL_EYES.right.pupil.r}
        />
      </g>
    </>
  );
}

export function OwlMark({ className, title, closed = false, ssrSlot }: OwlMarkProps) {
  const rawId = useId();
  const uid = `owl-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const dayLeftId = `${uid}-dl`;
  const dayRightId = `${uid}-dr`;
  const nightLeftId = `${uid}-nl`;
  const nightRightId = `${uid}-nr`;
  const closedLeftId = `${uid}-cl`;
  const closedRightId = `${uid}-cr`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={OWL_VIEWBOX}
      className={className ? `owl-svg ${className}` : "owl-svg"}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      data-owl-ssr={ssrSlot}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        {closed ? (
          <>
            <clipPath id={closedLeftId}>
              <polygon points={OWL_LIDS.closed.left} />
            </clipPath>
            <clipPath id={closedRightId}>
              <polygon points={OWL_LIDS.closed.right} />
            </clipPath>
          </>
        ) : (
          <>
            <clipPath id={dayLeftId}>
              <polygon points={OWL_LIDS.day.left} />
            </clipPath>
            <clipPath id={dayRightId}>
              <polygon points={OWL_LIDS.day.right} />
            </clipPath>
            <clipPath id={nightLeftId}>
              <polygon points={OWL_LIDS.night.left} />
            </clipPath>
            <clipPath id={nightRightId}>
              <polygon points={OWL_LIDS.night.right} />
            </clipPath>
          </>
        )}
      </defs>

      <g className="owl-v">
        <path d={OWL_PATHS.arm} />
        <path d={OWL_PATHS.arm} transform="translate(200,0) scale(-1,1)" />
        <path d={OWL_PATHS.beak} />
      </g>

      <g className="owl-eyes">
        {closed ? (
          <EyeCircles leftClipId={closedLeftId} rightClipId={closedRightId} />
        ) : (
          <>
            <g className="owl-eyes-day">
              <EyeCircles leftClipId={dayLeftId} rightClipId={dayRightId} />
            </g>
            <g className="owl-eyes-night">
              <EyeCircles leftClipId={nightLeftId} rightClipId={nightRightId} />
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
