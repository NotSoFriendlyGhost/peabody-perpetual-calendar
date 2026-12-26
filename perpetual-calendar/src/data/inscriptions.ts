import type { SourceId } from "./sources";

/**
 * English for the German and Latin engraved on the calendar, used by the
 * inscriptions panel and the readings panel.
 */

/** Season words as engraved in the seasons window (genitive: "Winter's beginning"). */
const SEASON_WORDS: Record<string, string> = {
  Frühlings: "Spring",
  Sommers: "Summer",
  Herbsts: "Autumn",
  Winters: "Winter",
};

/**
 * Month names in the seasons window. Some are in Latin after "in dem Monat"
 * (Martio, Junio: "in March", "in June"), others in German.
 */
const SEASON_MONTHS: Record<string, string> = {
  Martio: "March",
  Junio: "June",
  September: "September",
  Dezember: "December",
  December: "December",
};

/** Why each season begins in the month it does. */
const SEASON_WHY: Record<string, string> = {
  Spring: "the spring equinox",
  Summer: "the summer solstice, the longest day",
  Autumn: "the autumn equinox",
  Winter: "the winter solstice, the shortest day",
};

export interface SeasonReading {
  season: string;
  month: string;
  /** "Winter begins in the month of December" */
  sentence: string;
  why: string;
}

/** Read e.g. "Winters Anfang\nin dem Monat\nDezember" as English. */
export function readSeason(engraved: string | undefined): SeasonReading | null {
  if (!engraved) return null;
  const words = engraved.split(/\s+/);
  const season = SEASON_WORDS[words[0]];
  const month = SEASON_MONTHS[words[words.length - 1]] ?? words[words.length - 1];
  if (!season) return null;
  return {
    season,
    month,
    sentence: `${season} begins in the month of ${month}`,
    why: SEASON_WHY[season],
  };
}

/** One line of the engraving, with its English. */
export interface Gloss {
  engraved: string;
  english: string;
}

/**
 * Labels on the sun disc. Each is cut in two around its window, so it reads
 * across the window with the number in between: "Sonnen [4½] Auffgang".
 */
export interface SplitLabel {
  before: string;
  after: string;
  english: string;
}

export const SUN_LABELS: Record<string, SplitLabel> = {
  month: { before: "Die Monat", after: "des Jahrs", english: "The months of the year" },
  zodiac: { before: "SONNEN", after: "LAUF.", english: "The sun’s course (through the zodiac)" },
  sunrise: { before: "Sonnen", after: "Auffgang", english: "Sunrise" },
  dayLength: { before: "Tag", after: "Lang", english: "Day long" },
  sunset: { before: "Sonnen", after: "Vndergang", english: "Sunset" },
  nightLength: { before: "Nacht", after: "Lang", english: "Night long" },
};

/**
 * The weekday strip carries planet signs rather than words: in 1580 the
 * seven "planets" (wandering stars) of the earth-centred sky each ruled a day.
 */
export interface PlanetDay {
  symbol: string;
  planet: string;
  day: string;
  /** The Roman name of the day, and the German one an owner would have said. */
  latin: string;
  german: string;
  /** Where the English and German names come from. */
  names: string;
  /** Its place in the old sky and what it was thought to govern. */
  lore: string;
  metal: string;
  /** Sources for this planet's own sentences (shared ones are in PLANET_SOURCES). */
  sources: SourceId[];
}

export const PLANET_DAYS: PlanetDay[] = [
  {
    symbol: "☉",
    planet: "Sun",
    day: "Sunday",
    latin: "dies Solis",
    german: "Sonntag",
    names: "Sunday keeps the Roman name, “the Sun’s day”.",
    lore: "In 1580 the sun still counted as a planet circling the earth, though Copernicus had placed it at the centre in 1543.",
    metal: "gold",
    sources: ["clunies", "copernicus"],
  },
  {
    symbol: "☾",
    planet: "Moon",
    day: "Monday",
    latin: "dies Lunae",
    german: "Montag",
    names: "Monday keeps the Roman name, “the Moon’s day”.",
    lore: "It was thought to move the tides and moisten bodies, so physicians timed bloodletting by the moon.",
    metal: "silver",
    sources: ["clunies", "yaleAstrology"],
  },
  {
    symbol: "♂",
    planet: "Mars",
    day: "Tuesday",
    latin: "dies Martis",
    german: "Dienstag",
    names: "Tuesday is named for Tiw, the Germanic war god matched with Mars.",
    lore: "Astrologers counted Mars as a harmful planet, one that dries and burns.",
    metal: "iron",
    sources: ["clunies"],
  },
  {
    symbol: "☿",
    planet: "Mercury",
    day: "Wednesday",
    latin: "dies Mercurii",
    german: "Mittwoch",
    names: "Wednesday is named for Woden, the Germanic god matched with Mercury.",
    lore: "Astrologers tied Mercury to writing, trade and teaching.",
    metal: "quicksilver (mercury)",
    sources: ["clunies"],
  },
  {
    symbol: "♃",
    planet: "Jupiter",
    day: "Thursday",
    latin: "dies Jovis",
    german: "Donnerstag",
    names: "Thursday is named for Thunor, the Germanic thunder god matched with Jupiter.",
    lore: "Astrologers counted Jupiter as a beneficent, lucky planet.",
    metal: "tin",
    sources: ["clunies"],
  },
  {
    symbol: "♀",
    planet: "Venus",
    day: "Friday",
    latin: "dies Veneris",
    german: "Freitag",
    names: "Friday is named for Frig, the Germanic goddess matched with Venus.",
    lore: "Astrologers counted Venus, like Jupiter, as a beneficent planet.",
    metal: "copper",
    sources: ["clunies"],
  },
  {
    symbol: "♄",
    planet: "Saturn",
    day: "Saturday",
    latin: "dies Saturni",
    german: "Samstag",
    names: "Saturday keeps the Roman name, “Saturn’s day”.",
    lore: "Saturn, the outermost planet then known, was linked with old age.",
    metal: "lead",
    sources: ["clunies"],
  },
];
