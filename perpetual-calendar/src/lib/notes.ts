import type { DiscDef, DiscId, Side } from "@/data/types";
import { mod, shortestDelta } from "./geometry";

/**
 * A note is one inscription on the calendar that the panel can translate:
 * a window ("lunar-table"), a fixed label ("title"), or a month on the rim
 * ("rim:Januarius").
 */
export type NoteId = string;

const LABELS: Record<NoteId, string> = {
  "lunar-table": "Moon window",
  "moon-hole": "Moon hole",
  "season-wedge": "Seasons disc",
  title: "Top of the rim",
  "month-window": "Sun window",
  "night-window": "Night window",
  "dates-slot": "Planet signs",
};

export function noteLabel(id: NoteId): string {
  return id.startsWith("rim:") ? `Rim · ${id.slice(4)}` : (LABELS[id] ?? id);
}

/**
 * One ring of an outline: the part of a band between two engraved circles
 * (r0, r1) from one divider to the next (start, end, degrees clockwise).
 */
export interface Band {
  start: number;
  end: number;
  r0: number;
  r1: number;
}

/**
 * The shape of an inscription: bands stacked from the outside in, each sharing
 * an engraved circle with the next, so the outline can step where a star in
 * one band and a rosette in the next sit a few degrees apart. Or a whole disc.
 */
export type NoteShape = { kind: "bands"; bands: Band[] } | { kind: "disc"; r: number };

/** Where an inscription is engraved: on a turning disc, or on the fixed plate (disc null). */
export interface NoteArea {
  disc: DiscId | null;
  shape: NoteShape;
}

const bands = (...list: [number, number, number, number][]): NoteShape => ({
  kind: "bands",
  bands: list.map(([start, end, r0, r1]) => ({ start, end, r0, r1 })),
});

/*
 * Measured on the engravings (front-ink.png, back-ink.png). Each month's name
 * sits in the outer band and its saints' days in an oval panel below; panels
 * meet at rosettes, and a straight line through a rosette clears both
 * neighbours. Only beside the moon window and the title does the outline
 * step, along an engraved circle, because the band above belongs to them.
 */

// FRONT, on the turning lunar plate: rim 0.99, circle round the seasons disc
// 0.535. Beside the moon window its panels and the months' panels touch at
// about r 0.84, where the outlines step.
const F_RIM = 0.985;
const F_STEP = 0.84;
const F_IN = 0.545;
const FRONT_MONTHS: { month: string; shape: NoteShape }[] = [
  // the moon window's panels reach out over the month's corner, so the outline steps round them
  { month: "Januarius", shape: bands([34.5, 78.9, F_STEP, F_RIM], [25.8, 78.9, F_IN, F_STEP]) },
  { month: "Februarius", shape: bands([78.9, 128, F_IN, F_RIM]) },
  { month: "Martius", shape: bands([128, 175.8, F_IN, F_RIM]) },
  { month: "Aprilis", shape: bands([175.8, 224.7, F_IN, F_RIM]) },
  { month: "Mayus", shape: bands([224.7, 274.2, F_IN, F_RIM]) },
  { month: "Junius", shape: bands([274.2, 321.5, F_STEP, F_RIM], [274.2, 328, F_IN, F_STEP]) },
];

// BACK, on the fixed plate: rim 0.99, title band 0.868–0.968, date slot
// 0.736–0.866, planet signs 0.6–0.736; the sun disc ends at 0.585.
const B_RIM = 0.985;
const B_LINE = 0.868;
const B_IN = 0.592;
const BACK_MONTHS: { month: string; shape: NoteShape }[] = [
  { month: "Julius", shape: bands([48.6, 92.7, B_IN, B_RIM]) },
  { month: "Augustus", shape: bands([92.7, 140.6, B_IN, B_RIM]) },
  { month: "September", shape: bands([140.6, 188.6, B_IN, B_RIM]) },
  { month: "October", shape: bands([188.6, 233.2, B_IN, B_RIM]) },
  { month: "November", shape: bands([233.2, 280.4, B_IN, B_RIM]) },
  // the title takes the band above from its star at -38.9°
  { month: "December", shape: bands([280.4, 321.1, B_LINE, B_RIM], [280.4, 324.3, B_IN, B_LINE]) },
];

const AREAS: Record<NoteId, NoteArea> = {
  // the number window and the two panels either side ("Der ☾ ist, scheinet, und" … "tag alt, Stund, minuten")
  "lunar-table": { disc: "front-outer", shape: bands([-38, 34, 0.745, F_RIM]) },
  // the round hole and the two little panels beside it ("Ætas" … "Lune")
  "moon-hole": { disc: "front-outer", shape: bands([-34, 28.5, 0.5, 0.735]) },
  "season-wedge": { disc: "front-inner", shape: { kind: "disc", r: 0.475 } },
  // "Calendarium * Perpetuum", between the two stars at the top
  title: { disc: null, shape: bands([-38.9, 48.6, B_LINE, B_RIM]) },
  // the window and the words split around it: "Die Monat … des Jahrs", "SONNEN … LAUF.",
  // "Sonnen … Auffgang", "Tag … Lang"; the window alone reaches in to the sun
  "month-window": { disc: "back-inner", shape: bands([5, 140, 0.41, 0.57], [5, 160, 0.235, 0.41], [57, 91, 0.2, 0.235]) },
  // "Sonnen … Vndergang", "Nacht … Lang": the words run a long way round either side
  "night-window": { disc: "back-inner", shape: bands([179, 345, 0.235, 0.4]) },
  // the date slot and the planet signs under it, rosette to rosette
  "dates-slot": { disc: null, shape: bands([-35.7, 48.6, B_IN, B_LINE]) },
  ...Object.fromEntries(FRONT_MONTHS.map((m) => [`rim:${m.month}`, { disc: "front-outer", shape: m.shape }])),
  ...Object.fromEntries(BACK_MONTHS.map((m) => [`rim:${m.month}`, { disc: null, shape: m.shape }])),
};

/** The part of the calendar a note is about, to outline when it is open. */
export function noteArea(id: NoteId | null): NoteArea | null {
  return (id && AREAS[id]) || null;
}

/** The notes on one side, in reading order. */
export function notesFor(side: Side): NoteId[] {
  return side === "front"
    ? ["lunar-table", "moon-hole", "season-wedge", ...FRONT_MONTHS.map((m) => `rim:${m.month}`)]
    : ["title", "month-window", "night-window", "dates-slot", ...BACK_MONTHS.map((m) => `rim:${m.month}`)];
}

/** Is angle `a` within the clockwise arc from `start` to `end`? */
function inArc(a: number, start: number, end: number): boolean {
  return mod(a - start, 360) <= mod(end - start, 360);
}

function inside(shape: NoteShape, angle: number, r: number): boolean {
  return shape.kind === "disc"
    ? r <= shape.r
    : shape.bands.some((b) => r >= b.r0 && r <= b.r1 && inArc(angle, b.start, b.end));
}

/** Middle of a shape's widest band, in degrees. */
function centreOf(shape: NoteShape): number {
  if (shape.kind === "disc") return 0;
  const b = shape.bands[shape.bands.length - 1];
  return b.start + mod(b.end - b.start, 360) / 2;
}

/** The month a point falls in, else the nearest one (for points on the borders). */
function monthAt(months: { month: string; shape: NoteShape }[], angle: number, r: number): NoteId {
  const hit = months.find((m) => inside(m.shape, angle, r));
  if (hit) return `rim:${hit.month}`;
  let best = months[0];
  for (const m of months) {
    if (Math.abs(shortestDelta(centreOf(m.shape), angle)) < Math.abs(shortestDelta(centreOf(best.shape), angle))) {
      best = m;
    }
  }
  return `rim:${best.month}`;
}

/**
 * Which inscription a point on a disc belongs to. `angle` is measured on the
 * disc itself (its rotation taken off), `r` in normalized units (rim = 1).
 */
export function noteAt(disc: DiscDef, angle: number, r: number): NoteId | null {
  // seen only through its slot, over the planet signs
  if (disc.id === "back-dates") return "dates-slot";
  if (disc.id === "front-inner") return "season-wedge"; // "Die vier Jahrszeiten"

  for (const id of ["lunar-table", "moon-hole", "month-window", "night-window"]) {
    const area = AREAS[id];
    if (area.disc === disc.id && inside(area.shape, angle, r)) return id;
  }

  if (disc.id === "front-outer") return monthAt(FRONT_MONTHS, angle, r);
  if (disc.id === "back-inner") {
    // elsewhere on the sun disc: whichever window is nearer
    const centre = (id: string) => centreOf(AREAS[id].shape);
    return Math.abs(shortestDelta(centre("month-window"), angle)) <=
      Math.abs(shortestDelta(centre("night-window"), angle))
      ? "month-window"
      : "night-window";
  }
  return null;
}

/** Which inscription a point on the fixed back plate belongs to (`angle`, `r` as in noteAt). */
export function fixedNoteAt(angle: number, r: number): NoteId | null {
  if (inside(AREAS.title.shape, angle, r)) return "title";
  if (inside(AREAS["dates-slot"].shape, angle, r)) return "dates-slot";
  if (r >= 0.585) return monthAt(BACK_MONTHS, angle, r);
  return null;
}
