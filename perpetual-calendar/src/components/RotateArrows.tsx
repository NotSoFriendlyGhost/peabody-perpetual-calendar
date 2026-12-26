"use client";

import type { KeyboardEvent } from "react";
import type { DiscDef } from "@/data/types";
import { arcPath, polar } from "@/lib/geometry";

interface Props {
  disc: DiscDef;
  idPrefix: string;
  onStep: (direction: 1 | -1) => void;
}

/**
 * A pair of curved arrows sitting just outside a turnable disc, as in the
 * annotated reference drawings: left arrow turns it back one slot,
 * right arrow turns it forward one slot.
 */
export function RotateArrows({ disc, idPrefix, onStep }: Props) {
  const { angle, r, span } = disc.arrows;
  const gap = 3.2;
  const dot = polar(angle, r);

  return (
    <g className="rotate-arrows">
      <ArrowButton
        d={arcPath(angle - gap, angle - span / 2, r)}
        label={`Turn ${disc.name} back one slot (counter-clockwise)`}
        marker={`url(#${idPrefix}-arrowhead)`}
        onPress={() => onStep(-1)}
      />
      <ArrowButton
        d={arcPath(angle + gap, angle + span / 2, r)}
        label={`Turn ${disc.name} forward one slot (clockwise)`}
        marker={`url(#${idPrefix}-arrowhead)`}
        onPress={() => onStep(1)}
      />
      <circle cx={dot.x} cy={dot.y} r={0.017} className="rotate-arrows__dot" pointerEvents="none" />
    </g>
  );
}

function ArrowButton({
  d,
  label,
  marker,
  onPress,
}: {
  d: string;
  label: string;
  marker: string;
  onPress: () => void;
}) {
  function handleKey(e: KeyboardEvent<SVGGElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPress();
    }
  }
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      className="rotate-arrow"
      onClick={onPress}
      onKeyDown={handleKey}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <title>{label}</title>
      <path d={d} className="rotate-arrow__hit" />
      <path d={d} className="rotate-arrow__halo" />
      <path d={d} className="rotate-arrow__line" markerEnd={marker} />
    </g>
  );
}
