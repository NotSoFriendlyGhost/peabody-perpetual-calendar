import type { MoonPhase as Phase } from "@/data/types";

const ILLUMINATION: Record<Phase, { lit: number; waxing: boolean }> = {
  new: { lit: 0, waxing: true },
  "waxing-crescent": { lit: 0.25, waxing: true },
  "first-quarter": { lit: 0.5, waxing: true },
  "waxing-gibbous": { lit: 0.75, waxing: true },
  full: { lit: 1, waxing: true },
  "waning-gibbous": { lit: 0.75, waxing: false },
  "last-quarter": { lit: 0.5, waxing: false },
  "waning-crescent": { lit: 0.25, waxing: false },
};

export function isMoonPhase(value: string | undefined): value is Phase {
  return value !== undefined && value in ILLUMINATION;
}

/**
 * Path of the *shadowed* part of a moon of radius r centred at the origin.
 * Waxing moons are lit on the right (as seen from the northern hemisphere).
 */
export function moonShadowPath(phase: Phase, r: number): string | null {
  const { lit } = ILLUMINATION[phase];
  if (lit >= 1) return null;
  if (lit <= 0) return `M 0 ${-r} A ${r} ${r} 0 1 0 0 ${r} A ${r} ${r} 0 1 0 0 ${-r} Z`;
  // Dark limb: semicircle on the left from top to bottom, then the terminator
  // (half-ellipse) back to the top. It bulges right while less than half is lit.
  const rx = Math.abs(1 - 2 * lit) * r;
  const sweep = lit < 0.5 ? 0 : 1;
  return `M 0 ${-r} A ${r} ${r} 0 0 0 0 ${r} A ${rx} ${r} 0 0 ${sweep} 0 ${-r} Z`;
}

/** Shadow overlay drawn on top of the engraved moon face in the round window. */
export function MoonPhaseShadow({ phase, r }: { phase: Phase; r: number }) {
  const d = moonShadowPath(phase, r);
  if (!d) return null;
  const flip = ILLUMINATION[phase].waxing ? undefined : "scale(-1 1)";
  return <path d={d} transform={flip} fill="rgba(12, 12, 20, 0.62)" />;
}

/** Small stand-alone moon icon for the readings panel. */
export function MoonIcon({ phase, size = 22 }: { phase: Phase; size?: number }) {
  const d = moonShadowPath(phase, 1);
  const flip = ILLUMINATION[phase].waxing ? undefined : "scale(-1 1)";
  return (
    <svg viewBox="-1.1 -1.1 2.2 2.2" width={size} height={size} aria-hidden="true" className="inline-block align-[-5px]">
      <circle r={1} fill="#e8e4d8" />
      {d && <path d={d} transform={flip} fill="#2a2732" />}
      <circle r={1} fill="none" stroke="#8b8577" strokeWidth={0.08} />
    </svg>
  );
}
