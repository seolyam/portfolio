import type { Ref } from "react";
import { OWL_EYES, OWL_LIDS, OWL_PATHS, type LidState } from "@/lib/owl";

/** The owl's drawing, shared by the static mark, the 404 owl and the animated stage. */

const SIDES = ["left", "right"] as const;

type Pair<T> = readonly [left: Ref<T>, right: Ref<T>];

/** Lid clip paths, `${uid}l` and `${uid}r`; OwlEyes with the same uid is clipped by them. */
export function OwlLids({ uid, state, refs }: { uid: string; state: LidState; refs?: Pair<SVGPolygonElement> }) {
  return SIDES.map((side, i) => (
    <clipPath key={side} id={uid + side[0]}>
      <polygon ref={refs?.[i]} points={OWL_LIDS[state][side]} />
    </clipPath>
  ));
}

export function OwlEyes({
  uid,
  pupilClass = "owl-pupil",
  refs,
}: {
  uid: string;
  pupilClass?: string;
  refs?: Pair<SVGCircleElement>;
}) {
  return SIDES.map((side, i) => {
    const { pupil, ...eye } = OWL_EYES[side];
    return (
      <g key={side} clipPath={`url(#${uid}${side[0]})`}>
        <circle {...eye} />
        <circle ref={refs?.[i]} className={pupilClass} {...pupil} />
      </g>
    );
  });
}

export function OwlArms() {
  return (
    <>
      <path d={OWL_PATHS.arm} />
      <path d={OWL_PATHS.arm} transform="translate(200,0) scale(-1,1)" />
    </>
  );
}
