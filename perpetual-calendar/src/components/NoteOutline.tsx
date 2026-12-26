import type { Band, NoteArea } from "@/lib/notes";
import { polar } from "@/lib/geometry";

const n = (v: number) => Number(v.toFixed(4)); // fixed precision: server and browser draw identical paths

function pt(angle: number, r: number): string {
  const p = polar(angle, r);
  return `${n(p.x)} ${n(p.y)}`;
}

/** An arc along radius r from angle a to angle b, clockwise if b is larger. */
function arc(a: number, b: number, r: number): string {
  if (a === b) return "";
  const sweep = b > a ? 1 : 0;
  const large = Math.abs(b - a) > 180 ? 1 : 0;
  return `A ${n(r)} ${n(r)} 0 ${large} ${sweep} ${pt(b, r)}`;
}

/**
 * One closed outline round bands stacked from the outside in: along the top,
 * down the clockwise side band by band, back along the bottom, and up the
 * other side, stepping along each shared circle where the dividers move.
 */
export function bandsPath(bands: Band[]): string {
  const first = bands[0];
  const last = bands[bands.length - 1];
  const d = [`M ${pt(first.start, first.r1)}`, arc(first.start, first.end, first.r1)];
  bands.forEach((b, i) => {
    d.push(`L ${pt(b.end, b.r0)}`);
    const next = bands[i + 1];
    if (next) d.push(arc(b.end, next.end, b.r0));
  });
  d.push(arc(last.end, last.start, last.r0));
  for (let i = bands.length - 1; i >= 0; i--) {
    const b = bands[i];
    d.push(`L ${pt(b.start, b.r1)}`);
    const prev = bands[i - 1];
    if (prev) d.push(arc(b.start, prev.start, b.r1));
  }
  d.push("Z");
  return d.filter(Boolean).join(" ");
}

/** The blue outline round the inscription whose note is open. */
export function NoteOutline({ area }: { area: NoteArea }) {
  const { shape } = area;
  return shape.kind === "disc" ? (
    <circle r={shape.r - 0.004} className="window-lit" pointerEvents="none" />
  ) : (
    <path d={bandsPath(shape.bands)} className="window-lit" pointerEvents="none" />
  );
}
