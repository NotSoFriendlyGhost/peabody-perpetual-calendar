/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CALENDAR DATA: this is the file to edit when you transcribe more rotations.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Each turnable disc has a fixed number of slots (click positions). Slot 0 is
 * the position shown in the engraving. Pressing the clockwise arrow (or
 * dragging clockwise) goes to slot 1, 2, 3 … and wraps back to 0.
 *
 * To fill in a slot, add its number to the `known` object passed to
 * `fillSlots`, with the values you can read in the windows. Example:
 *
 *     fillSlots(30, {
 *       0: { lunarDay: "15", hours: "12", minutes: "0", phase: "full" },
 *       1: { lunarDay: "14", hours: "11", minutes: "12" },   // ← new
 *     })
 *
 * Any field you leave out is shown as a placeholder ("?") in the window and
 * as "not yet transcribed" in the readings panel.
 *
 * Note: on the real object, what shows in a window depends on the angle
 * *between* that disc and the plate underneath it. To keep transcription
 * simple, each disc's windows here depend only on that disc's own slot.
 *
 * Window and disc positions use normalized coordinates (rim radius = 1) and
 * degrees clockwise from 12 o'clock. Open the app with `?debug=1` to see
 * them outlined on top of the engraving.
 */

import type { DiscDef, DiscId, FaceDef, MoonPhase, SlotValues } from "./types";

/** Build a full slot list: everything is a placeholder except the slots in `known`. */
export function fillSlots(count: number, known: Record<number, SlotValues> = {}): SlotValues[] {
  return Array.from({ length: count }, (_, i) => ({ ...(known[i] ?? {}) }));
}

export const MOON_PHASES: { key: MoonPhase; label: string }[] = [
  { key: "new", label: "New Moon" },
  { key: "waxing-crescent", label: "Waxing Crescent" },
  { key: "first-quarter", label: "First Quarter" },
  { key: "waxing-gibbous", label: "Waxing Gibbous" },
  { key: "full", label: "Full Moon" },
  { key: "waning-gibbous", label: "Waning Gibbous" },
  { key: "last-quarter", label: "Last Quarter" },
  { key: "waning-crescent", label: "Waning Crescent" },
];

export const ZODIAC: Record<string, string> = {
  "♈": "Aries",
  "♉": "Taurus",
  "♊": "Gemini",
  "♋": "Cancer",
  "♌": "Leo",
  "♍": "Virgo",
  "♎": "Libra",
  "♏": "Scorpio",
  "♐": "Sagittarius",
  "♑": "Capricorn",
  "♒": "Aquarius",
  "♓": "Pisces",
};

// ── DAY-OF-WEEK RING ────────────────────────────────────────────────────────
// On the back, a ring engraved with the days of the month 1–31 turns under the
// fixed plate. A curved slot shows seven of them, each above one planet symbol
// for the days of the week (☉ Sunday … ♄ Saturday). On the engraving the slot
// reads 31, 1, 2, 3, 4, 5, 6. The cells are 360/31 ≈ 11.6° apart, so the ring
// holds 1–31 once round, and the video shows it running from 1–7 to 27…31, 1, 2.
const DATE_STEP = 360 / 31;
const DATE_WINDOW_CENTRE = 7; // degrees: centre of the seven-cell slot on the engraving
export const WEEKDAYS = [
  { key: "sun", symbol: "☉", day: "Sunday" },
  { key: "mon", symbol: "☾", day: "Monday" },
  { key: "tue", symbol: "♂", day: "Tuesday" },
  { key: "wed", symbol: "☿", day: "Wednesday" },
  { key: "thu", symbol: "♃", day: "Thursday" },
  { key: "fri", symbol: "♀", day: "Friday" },
  { key: "sat", symbol: "♄", day: "Saturday" },
];
/** Label i sits i cells clockwise of the left-hand cell; label 0 is 31, as engraved. */
const DATE_LABELS = Array.from({ length: 31 }, (_, i) => String(((30 + i) % 31) + 1));

/**
 * Turning the ring clockwise by k cells moves earlier dates into the slot, so
 * slot k shows the label k places before each cell's slot-0 label.
 */
function dateSlots(): SlotValues[] {
  return Array.from({ length: 31 }, (_, k) =>
    Object.fromEntries(WEEKDAYS.map((w, j) => [w.key, DATE_LABELS[(((j - k) % 31) + 31) % 31]])),
  );
}

const BACK_DATES: DiscDef = {
  id: "back-dates",
  side: "back",
  name: "Day-of-week ring",
  description:
    "A ring of dates (1–31) that turns under the back plate. The curved slot at the top shows seven of them, one above each planet symbol for the days of the week.",
  shape: { kind: "ring", r0: 0.738, r1: 0.866 },
  slotCount: 31,
  fields: WEEKDAYS.map((w) => ({ key: w.key, engraved: w.symbol, label: `${w.symbol} ${w.day}` })),
  windows: [],
  aperture: { start: DATE_WINDOW_CENTRE - 3.5 * DATE_STEP, end: DATE_WINDOW_CENTRE + 3.5 * DATE_STEP },
  ringLabels: { labels: DATE_LABELS, start: DATE_WINDOW_CENTRE - 3 * DATE_STEP, fontSize: 0.1 },
  arrows: { angle: DATE_WINDOW_CENTRE, r: 1.08, span: 44 },
  slots: dateSlots(),
};

export const DISCS: Record<DiscId, DiscDef> = {
  // ── FRONT ────────────────────────────────────────────────────────────────
  "front-outer": {
    id: "front-outer",
    side: "front",
    name: "Lunar plate",
    description:
      "The large front plate (January–June). Its square window shows the age of the moon and how long it shines; the round hole below shows the phase.",
    shape: { kind: "ring", r0: 0.475, r1: 1 },
    slotCount: 30, // one slot per day of the 30-day lunar cycle
    fields: [
      { key: "lunarDay", engraved: "tag alt", label: "Age of the moon", unit: "days" },
      { key: "hours", engraved: "Stund", label: "Moonshine, hours", unit: "h" },
      { key: "minutes", engraved: "minuten", label: "Moonshine, minutes", unit: "min" },
      { key: "phase", engraved: "Ætas · Lune", label: "Phase" },
    ],
    windows: [
      {
        kind: "sector",
        id: "lunar-table",
        start: -10.3,
        end: 4.4,
        r0: 0.755,
        r1: 0.985,
        bands: [
          { field: "lunarDay", r0: 0.905, r1: 0.985 },
          { field: "hours", r0: 0.83, r1: 0.905 },
          { field: "minutes", r0: 0.755, r1: 0.83 },
        ],
      },
      { kind: "circle", id: "moon-hole", angle: -2, r: 0.617, radius: 0.124, field: "phase" },
    ],
    arrows: { angle: 38, r: 1.1, span: 30 },
    // Slot 0 is as engraved and on the real object: "Der ☾ ist 15 tag alt, scheinet 12 Stund und 0 minuten".
    // Slots 1–29 were read from the lunar-plate video (see perpetual-calendar-transcription.xlsx), one
    // turn at a time. Moonshine grows by 48 minutes a day up to 12 h at the full moon (day 15).
    // Phase names follow the moon's age: it waxes from new (day 1) to full (day 15), then wanes.
    slots: fillSlots(30, {
      0: { lunarDay: "15", hours: "12", minutes: "0", phase: "full" },
      1: { lunarDay: "14", hours: "11", minutes: "12", phase: "waxing-gibbous" },
      2: { lunarDay: "13", hours: "10", minutes: "24", phase: "waxing-gibbous" },
      3: { lunarDay: "12", hours: "9", minutes: "36", phase: "waxing-gibbous" },
      4: { lunarDay: "11", hours: "8", minutes: "48", phase: "waxing-gibbous" },
      5: { lunarDay: "10", hours: "8", minutes: "0", phase: "waxing-gibbous" },
      6: { lunarDay: "9", hours: "7", minutes: "12", phase: "first-quarter" },
      7: { lunarDay: "8", hours: "6", minutes: "24", phase: "first-quarter" },
      8: { lunarDay: "7", hours: "5", minutes: "36", phase: "waxing-crescent" },
      9: { lunarDay: "6", hours: "4", minutes: "48", phase: "waxing-crescent" },
      10: { lunarDay: "5", hours: "4", minutes: "0", phase: "waxing-crescent" },
      11: { lunarDay: "4", hours: "3", minutes: "12", phase: "waxing-crescent" },
      12: { lunarDay: "3", hours: "2", minutes: "24", phase: "waxing-crescent" },
      13: { lunarDay: "2", hours: "1", minutes: "36", phase: "waxing-crescent" },
      14: { lunarDay: "1", hours: "0", minutes: "48", phase: "new" },
      15: { lunarDay: "30", hours: "0", minutes: "0", phase: "new" },
      16: { lunarDay: "29", hours: "0", minutes: "48", phase: "new" },
      17: { lunarDay: "28", hours: "1", minutes: "36", phase: "waning-crescent" },
      18: { lunarDay: "27", hours: "2", minutes: "24", phase: "waning-crescent" },
      19: { lunarDay: "26", hours: "3", minutes: "12", phase: "waning-crescent" },
      20: { lunarDay: "25", hours: "4", minutes: "0", phase: "waning-crescent" },
      21: { lunarDay: "24", hours: "4", minutes: "48", phase: "last-quarter" },
      22: { lunarDay: "23", hours: "5", minutes: "36", phase: "last-quarter" },
      23: { lunarDay: "22", hours: "6", minutes: "24", phase: "waning-gibbous" },
      24: { lunarDay: "21", hours: "7", minutes: "12", phase: "waning-gibbous" },
      25: { lunarDay: "20", hours: "8", minutes: "0", phase: "waning-gibbous" },
      26: { lunarDay: "19", hours: "8", minutes: "48", phase: "waning-gibbous" },
      27: { lunarDay: "18", hours: "9", minutes: "36", phase: "waning-gibbous" },
      28: { lunarDay: "17", hours: "10", minutes: "24", phase: "waning-gibbous" },
      29: { lunarDay: "16", hours: "11", minutes: "12", phase: "waning-gibbous" },
    }),
  },

  "front-inner": {
    id: "front-inner",
    side: "front",
    name: "Seasons disc",
    description:
      "The small front disc. Its wedge-shaped window, labelled “Die vier Jahrszeiten” (the four seasons), shows one season at a time.",
    shape: { kind: "disc", r: 0.475 },
    slotCount: 4,
    fields: [{ key: "season", engraved: "Jahrszeiten", label: "Season" }],
    windows: [
      {
        kind: "sector",
        id: "season-wedge",
        start: 152,
        end: 244,
        r0: 0.25,
        r1: 0.468,
        bands: [{ field: "season", r0: 0.258, r1: 0.458, fontSize: 0.07, curved: true }],
      },
    ],
    arrows: { angle: 180, r: 0.515, span: 40 },
    // Read from the seasons videos (slot 0 = position in the engraving); the second video shows "Dezember" with a z. \n marks a line break in the window.
    slots: fillSlots(4, {
      0: { season: "Herbsts Anfang\nin dem Monat\nSeptember" },
      1: { season: "Winters Anfang\nin dem Monat\nDezember" },
      2: { season: "Frühlings Anfang\nin dem Monat\nMartio" },
      3: { season: "Sommers Anfang\nin dem Monat\nJunio" },
    }),
  },

  // ── BACK ─────────────────────────────────────────────────────────────────
  "back-inner": {
    id: "back-inner",
    side: "back",
    name: "Sun disc",
    description:
      "The small back disc. The large window shows the month, the sun’s zodiac sign, sunrise and day length; the small window shows sunset and night length.",
    shape: { kind: "disc", r: 0.585 },
    slotCount: 12, // one slot per month
    fields: [
      { key: "month", engraved: "Die Monat", label: "Month" },
      { key: "days", engraved: "Die Monat", label: "Days in the month", unit: "days" },
      { key: "zodiac", engraved: "SONNEN LAUF.", label: "Sun’s zodiac sign" },
      { key: "sunrise", engraved: "Sonnen Auffgang", label: "Sunrise", unit: "o’clock" },
      { key: "dayLength", engraved: "Tag Lang", label: "Length of day", unit: "h" },
      { key: "sunset", engraved: "Sonnen Vndergang", label: "Sunset", unit: "o’clock" },
      { key: "nightLength", engraved: "Nacht Lang", label: "Length of night", unit: "h" },
    ],
    windows: [
      {
        kind: "sector",
        id: "month-window",
        start: 57,
        end: 91,
        r0: 0.2,
        r1: 0.565,
        bands: [
          { field: "month", r0: 0.49, r1: 0.565, fontSize: 0.05 },
          { field: "days", r0: 0.425, r1: 0.49, fontSize: 0.05 },
          { field: "zodiac", r0: 0.355, r1: 0.425, fontSize: 0.06 },
          { field: "sunrise", r0: 0.28, r1: 0.355 },
          { field: "dayLength", r0: 0.2, r1: 0.28 },
        ],
      },
      {
        kind: "sector",
        id: "night-window",
        // Measured on the engraving and the Peabody photo: the slot runs from about 245° to 272°.
        start: 245.5,
        end: 271.5,
        r0: 0.24,
        r1: 0.385,
        bands: [
          { field: "sunset", r0: 0.307, r1: 0.385 },
          { field: "nightLength", r0: 0.24, r1: 0.307 },
        ],
      },
    ],
    arrows: { angle: 112, r: 0.62, span: 44 },
    // Slot 0 is as engraved (June). Slots 1–11 were read from the sun-disc video, turning one month
    // at a time. "days" is the number of days in the month, engraved under the month name.
    slots: fillSlots(12, {
      0: { month: "Junius", days: "30", zodiac: "♋", sunrise: "4", dayLength: "16", sunset: "8", nightLength: "8" },
      1: { month: "Julius", days: "31", zodiac: "♌", sunrise: "4½", dayLength: "15", sunset: "7½", nightLength: "9" },
      2: { month: "Augustus", days: "31", zodiac: "♍", sunrise: "5", dayLength: "14", sunset: "7", nightLength: "10" },
      3: {
        month: "September",
        days: "30",
        zodiac: "♎",
        sunrise: "6",
        dayLength: "12",
        sunset: "6",
        nightLength: "12",
      },
      4: { month: "October", days: "31", zodiac: "♏", sunrise: "7", dayLength: "10", sunset: "5", nightLength: "14" },
      5: {
        month: "November",
        days: "30",
        zodiac: "♐",
        sunrise: "7½",
        dayLength: "9",
        sunset: "4½",
        nightLength: "15",
      },
      6: { month: "December", days: "31", zodiac: "♑", sunrise: "8", dayLength: "8", sunset: "4", nightLength: "16" },
      7: {
        month: "Januarius",
        days: "31",
        zodiac: "♒",
        sunrise: "7½",
        dayLength: "9",
        sunset: "4½",
        nightLength: "15",
      },
      8: {
        month: "Februarius",
        days: "28",
        zodiac: "♓",
        sunrise: "7",
        dayLength: "10",
        sunset: "5",
        nightLength: "14",
      },
      9: { month: "Martius", days: "31", zodiac: "♈", sunrise: "6", dayLength: "12", sunset: "6", nightLength: "12" },
      10: { month: "Aprilis", days: "30", zodiac: "♉", sunrise: "5", dayLength: "14", sunset: "7", nightLength: "10" },
      11: { month: "Maius", days: "31", zodiac: "♊", sunrise: "4½", dayLength: "15", sunset: "7½", nightLength: "9" },
    }),
  },
  "back-dates": BACK_DATES,
};

export const FACES: Record<"front" | "back", FaceDef> = {
  front: {
    side: "front",
    title: "Front",
    subtitle: "January – June · moon & seasons",
    image: "/calendar/front-ink.png",
    discs: ["front-outer", "front-inner"],
  },
  back: {
    side: "back",
    title: "Back",
    subtitle: "July – December · sun & months",
    image: "/calendar/back-ink.png",
    fixed: { kind: "ring", r0: 0.585, r1: 1 },
    discs: ["back-inner", "back-dates"],
  },
};

/**
 * Where each month's name sits on the large plates (slot 0), used to work
 * out which month is at the top after turning the front plate.
 */
export const FRONT_MONTH_ANGLES: { month: string; angle: number }[] = [
  { month: "Januarius", angle: 53 },
  { month: "Februarius", angle: 100 },
  { month: "Martius", angle: 148 },
  { month: "Aprilis", angle: 194 },
  { month: "Mayus", angle: 250 },
  { month: "Junius", angle: 300 },
];
