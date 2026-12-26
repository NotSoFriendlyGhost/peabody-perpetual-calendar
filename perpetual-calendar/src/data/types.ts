export type Side = "front" | "back";

export type DiscId = "front-outer" | "front-inner" | "back-inner" | "back-dates";

/** One value that a window can show, e.g. the lunar day or the sunrise hour. */
export interface FieldDef {
  key: string;
  /** Wording engraved on the object next to the window. */
  engraved: string;
  /** Plain-English label for the readings panel. */
  label: string;
  /** Optional unit appended in the readings panel, e.g. "h". */
  unit?: string;
}

/** A band inside a wedge window: one field shown between two radii. */
export interface WindowBand {
  field: string;
  r0: number;
  r1: number;
  /** Font size in normalized units (rim radius = 1). */
  fontSize?: number;
  /**
   * Engrave the text along arcs around the disc centre instead of straight
   * across the window, one arc per line ("\n" in the value), outermost first.
   * Letters face away from the centre, as on the seasons disc.
   */
  curved?: boolean;
}

/** A wedge-shaped (annular sector) opening cut into a disc. */
export interface SectorWindow {
  kind: "sector";
  id: string;
  /** Start and end angle, clockwise from 12 o'clock, when the disc is at slot 0. */
  start: number;
  end: number;
  r0: number;
  r1: number;
  bands: WindowBand[];
}

/** A round opening cut into a disc (the moon-phase hole). */
export interface CircleWindow {
  kind: "circle";
  id: string;
  angle: number;
  r: number;
  radius: number;
  field: string;
}

export type WindowDef = SectorWindow | CircleWindow;

export type DiscShape = { kind: "disc"; r: number } | { kind: "ring"; r0: number; r1: number };

/**
 * What the windows show at one slot. Leave a field out (or set it to
 * undefined) and the app shows it as a placeholder.
 */
export type SlotValues = Record<string, string | undefined>;

export interface DiscDef {
  id: DiscId;
  side: Side;
  name: string;
  description: string;
  shape: DiscShape;
  slotCount: number;
  fields: FieldDef[];
  windows: WindowDef[];
  /** Where the rotate-arrow pair sits (fixed on the page, just outside the disc). */
  arrows: { angle: number; r: number; span: number };
  /** One entry per slot. Slot 0 is the position shown in the engraving. */
  slots: SlotValues[];
  /**
   * For a ring hidden under a fixed plate: the fixed opening (degrees clockwise
   * from 12 o'clock) through which part of it can be seen. The opening does not
   * turn; the ring turns underneath it.
   */
  aperture?: { start: number; end: number };
  /** Labels engraved evenly around the ring; label 0 is centred on `start` (degrees) at slot 0. */
  ringLabels?: { labels: string[]; start: number; fontSize?: number };
}

export interface FaceDef {
  side: Side;
  title: string;
  subtitle: string;
  /** Engraving with transparent paper, centered on the rivet. */
  image: string;
  /** Part of the face that never turns (drawn under the discs). */
  fixed?: DiscShape;
  /** Turnable discs, drawn bottom to top. */
  discs: DiscId[];
}

export type MoonPhase =
  | "new"
  | "waxing-crescent"
  | "first-quarter"
  | "waxing-gibbous"
  | "full"
  | "waning-gibbous"
  | "last-quarter"
  | "waning-crescent";
