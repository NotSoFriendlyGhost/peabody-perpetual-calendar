import type { CircleWindow } from "@/data/types";
import { polar } from "@/lib/geometry";

/**
 * The round moon window, as on the real calendar.
 *
 * Behind the hole sits a hidden disc that turns one day (12°) with each step of
 * the lunar plate. Read from the lunar videos, one frame per day of the cycle:
 *  - day 15: the engraved moon face fills the hole;
 *  - days 14 and 16: only the edge of the face, sliding out of view;
 *  - days 11–13 and 17–20: plain silver;
 *  - towards new moon a hatched band rises from the bottom of the hole;
 *  - days 29, 30 and 1: an engraved starry sky, with no moon at all.
 * Drawing it as a turning disc gives the in-between days for free.
 */

const DAY = 12; // degrees the hidden disc turns per day of the 30-day cycle

/**
 * The hatched band, by angular distance from new moon (degrees), as heights in
 * the hole (0 = its bottom edge, 1 = its top). Far from new moon the band hugs
 * the bottom and slowly thickens; close to it the whole band lifts up and away,
 * uncovering the starry sky underneath (days 2 and 28 in the video).
 */
const BAND_TOP: [number, number][] = [
  [12, 1.4],
  [28, 0.78],
  [40, 0.42],
  [110, 0.25],
  [135, -0.05],
];
const BAND_BOTTOM: [number, number][] = [
  [12, 1.4],
  [32, -0.1],
];

function lerp(table: [number, number][], u: number): number {
  if (u <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [u0, v0] = table[i - 1];
    const [u1, v1] = table[i];
    if (u <= u1) return v0 + ((u - u0) / (u1 - u0)) * (v1 - v0);
  }
  return table[table.length - 1][1];
}

/** Stars of the night sky: angle from new moon, and offset from the hole's centre line. */
const STARS: [number, number][] = [
  [-30, 0.05],
  [-25, -0.06],
  [-21, 0.02],
  [-16, -0.05],
  [-11, 0.06],
  [-7, -0.01],
  [-2, 0.07],
  [1, -0.06],
  [5, 0.02],
  [9, 0.07],
  [12, -0.04],
  [16, 0.04],
  [21, -0.06],
  [25, 0.03],
  [30, -0.02],
];

const n = (v: number) => Number(v.toFixed(4)); // fixed precision: server and browser draw identical paths

function starPath(cx: number, cy: number, r: number): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.42 : r;
    return `${n(cx + rr * Math.sin(a))} ${n(cy - rr * Math.cos(a))}`;
  });
  return `M ${pts.join(" L ")} Z`;
}

interface Props {
  w: CircleWindow;
  /** Age of the moon, 1–30 (15 = full). */
  lunarDay: number;
  /** The plate's engraving, for the moon face. */
  image: string;
  idPrefix: string;
}

export function MoonWindow({ w, lunarDay, image, idPrefix }: Props) {
  const { x, y } = polar(w.angle, w.r);
  const R = w.radius * 0.93; // the opening
  const r = w.r; // the calendar's centre sits at (0, r) in the window's frame
  // On the real calendar the face leaves the hole to the left after full moon.
  const turn = -((((15 - lunarDay) % 30) + 30) % 30) * DAY;
  const id = `${idPrefix}-${w.id}`;

  // A point on the hidden disc, `deg` round from the face and `rho` from the calendar's centre.
  const at = (deg: number, rho: number) => {
    const a = (deg * Math.PI) / 180;
    return `${n(-rho * Math.sin(a))} ${n(r - rho * Math.cos(a))}`;
  };
  const height = (h: number) => r - R + 2 * R * h; // a height in the hole, as a distance from the centre

  // The hatched band on each side of new moon: its top edge out, its bottom edge back.
  const bandSide = (sign: 1 | -1) => {
    const us: number[] = [];
    for (let u = 135; u >= 12; u -= 2) us.push(u);
    const top = us.map((u) => at(180 - sign * u, height(lerp(BAND_TOP, u))));
    const bottom = us.map((u) => at(180 - sign * u, height(lerp(BAND_BOTTOM, u)))).reverse();
    return { area: `M ${[...top, ...bottom].join(" L ")} Z`, edges: [`M ${top.join(" L ")}`, `M ${bottom.join(" L ")}`] };
  };
  const sides = [bandSide(1), bandSide(-1)];

  return (
    <g transform={`translate(${n(x)} ${n(y)}) rotate(${w.angle})`}>
      <defs>
        <clipPath id={`${id}-hole`}>
          <circle r={R} />
        </clipPath>
        <clipPath id={`${id}-face`}>
          <circle r={R * 0.98} />
        </clipPath>
        <pattern
          id={`${id}-hatch`}
          patternUnits="userSpaceOnUse"
          width={0.011}
          height={0.03}
          patternTransform="rotate(32)"
        >
          <line x1={0.0055} y1={0.002} x2={0.0055} y2={0.024} stroke="var(--ink)" strokeWidth={0.003} />
        </pattern>
      </defs>

      <g clipPath={`url(#${id}-hole)`}>
        <circle r={R} fill="#cdd0d4" />
        <g transform={`rotate(${turn} 0 ${r})`}>
          {/* the moon face, cut from the engraving where the hole sits at full moon */}
          <g clipPath={`url(#${id}-face)`}>
            <g transform={`rotate(${-w.angle}) translate(${n(-x)} ${n(-y)})`}>
              <image href={image} x={-1} y={-1} width={2} height={2} preserveAspectRatio="xMidYMid meet" />
            </g>
          </g>
          {/* the night sky lies under the band, so stars appear as it lifts away */}
          {STARS.map(([deg, dy], i) => {
            const [sx, sy] = at(180 + deg, r - dy).split(" ").map(Number);
            return <path key={i} d={starPath(sx, sy, 0.017)} fill="var(--ink)" />;
          })}
          {sides.map((s, i) => (
            <g key={i}>
              <path d={s.area} fill="#cdd0d4" />
              <path d={s.area} fill={`url(#${id}-hatch)`} />
              {s.edges.map((e, j) => (
                <path key={j} d={e} fill="none" stroke="var(--ink)" strokeWidth={0.004} />
              ))}
            </g>
          ))}
        </g>
        {/* the hole's wall: a little shade on the far side */}
        <circle r={R} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth={0.014} />
      </g>
    </g>
  );
}
