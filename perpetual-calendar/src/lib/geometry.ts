/**
 * Geometry helpers for the calendar faces.
 *
 * Conventions used everywhere in the app:
 * - Coordinates are normalized so the rim of the calendar has radius 1 and the
 *   rivet sits at (0, 0). The y-axis points down, as in SVG.
 * - Angles are in degrees, measured clockwise from 12 o'clock (straight up).
 * - Disc rotations are cumulative (they can go past 360 or below 0) so that
 *   animations always take the short way round.
 */

/** Always-positive modulo (JavaScript's % keeps the sign of the dividend). */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Angle of a point relative to the center, clockwise from 12 o'clock, in (-180, 180]. */
export function pointAngle(dx: number, dy: number): number {
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

/**
 * Smallest signed difference to get from angle `from` to angle `to`, in [-180, 180).
 * Used while dragging so that crossing the ±180° seam doesn't make the disc jump.
 */
export function shortestDelta(from: number, to: number): number {
  return mod(to - from + 180, 360) - 180;
}

/** Snap a cumulative angle to the nearest multiple of `step`. */
export function snapAngle(angle: number, step: number): number {
  const snapped = Math.round(angle / step) * step;
  // Avoid returning -0, which makes tests and UI output noisy.
  return snapped === 0 ? 0 : snapped;
}

/** Which slot (0 … count-1) a cumulative angle points at, after snapping. */
export function slotFromAngle(angle: number, count: number): number {
  const step = 360 / count;
  return mod(Math.round(angle / step), count);
}

/** Cartesian position of a polar coordinate (clockwise-from-top convention). */
export function polar(angleDeg: number, r: number): { x: number; y: number } {
  const t = (angleDeg * Math.PI) / 180;
  return { x: r * Math.sin(t), y: -r * Math.cos(t) };
}

const f = (n: number) => Number(n.toFixed(5));

/** SVG path for a ring between radii r0 < r1 (use with fill-rule="evenodd"). */
export function annulusPath(r0: number, r1: number): string {
  const circle = (r: number) =>
    `M 0 ${f(-r)} A ${f(r)} ${f(r)} 0 1 1 0 ${f(r)} A ${f(r)} ${f(r)} 0 1 1 0 ${f(-r)} Z`;
  return r0 <= 0 ? circle(r1) : `${circle(r1)} ${circle(r0)}`;
}

/** SVG path for a wedge-shaped window from angle a0 to a1 (clockwise) between radii r0 and r1. */
export function sectorPath(a0: number, a1: number, r0: number, r1: number): string {
  const sweep = a1 - a0;
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const p1 = polar(a0, r1);
  const p2 = polar(a1, r1);
  const p3 = polar(a1, r0);
  const p4 = polar(a0, r0);
  return [
    `M ${f(p1.x)} ${f(p1.y)}`,
    `A ${f(r1)} ${f(r1)} 0 ${large} 1 ${f(p2.x)} ${f(p2.y)}`,
    `L ${f(p3.x)} ${f(p3.y)}`,
    `A ${f(r0)} ${f(r0)} 0 ${large} 0 ${f(p4.x)} ${f(p4.y)}`,
    "Z",
  ].join(" ");
}

/** SVG path for an open arc (used for text paths and the rotate arrows). */
export function arcPath(a0: number, a1: number, r: number): string {
  const p1 = polar(a0, r);
  const p2 = polar(a1, r);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweepFlag = a1 > a0 ? 1 : 0;
  return `M ${f(p1.x)} ${f(p1.y)} A ${f(r)} ${f(r)} 0 ${large} ${sweepFlag} ${f(p2.x)} ${f(p2.y)}`;
}

/**
 * Which of several labelled angles is currently closest to 12 o'clock once the
 * plate carrying them has been rotated by `rotation` degrees.
 */
export function nearestToTop<T extends { angle: number }>(items: T[], rotation: number): T {
  let best = items[0];
  let bestDist = Infinity;
  for (const item of items) {
    const d = Math.abs(shortestDelta(0, item.angle + rotation));
    if (d < bestDist) {
      best = item;
      bestDist = d;
    }
  }
  return best;
}
