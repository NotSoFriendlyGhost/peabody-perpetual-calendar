/**
 * Sources for the notes in the inscriptions panel. Every note lists the ones
 * its text rests on. Web pages were checked to load and to say what the note
 * says (December 2026). Only sources that can be opened and read in English are kept.
 */

export interface Source {
  /**
   * Chicago bibliography-style citation, shown as written. Text between
   * asterisks is set in italics (titles of books, journals, sites, objects).
   */
  cite: string;
  url?: string;
}

/** When the web pages without a publication date were last checked. */
const ACCESSED = "Accessed December 13, 2026.";

export const SOURCES = {
  object: {
    cite:
      "*Perpetual Calendar (Calendarium Perpetuum)*. Probably Nuremberg, ca. 1580. Engraved silver. Yale Peabody Museum, New Haven, CT, HST.400862. Photographs YPM-HST-400862_018 and _027, provided by the Yale Peabody Museum, December 1, 2026.",
  },
  peabody: {
    cite: "Yale Peabody Museum. “Looking Back on Time.” November 30, 2025.",
    url: "https://peabody.yale.edu/news/perpetual-calendar",
  },
  dealer: {
    cite: "“Perpetual Calendar, German, c1580.” Dealer’s description. PDF, n.d. Provided by the Yale Peabody Museum, November 1, 2026.",
  },
  ptolemy: {
    cite: "Ptolemy. *Tetrabiblos*. Translated by F. E. Robbins. Loeb Classical Library 435. Cambridge, MA: Harvard University Press, 1940. Book I, §§ 2, 4–5; Book IV, §§ 4, 10.",
    url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/",
  },
  cassiusDio: {
    cite: "Cassius Dio. *Roman History*. Vol. 3. Translated by Earnest Cary. Loeb Classical Library 53. Cambridge, MA: Harvard University Press, 1914. 37.18–19.",
    url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/37*.html",
  },
  clunies: {
    cite: "Clunies Ross, Margaret. “Explainer: The Gods behind the Days of the Week.” *The Conversation*, January 1, 2018.",
    url: "https://theconversation.com/explainer-the-gods-behind-the-days-of-the-week-87170",
  },
  getty: {
    cite: `Getty Research Institute. “Alchemical Symbols.” *The Art of Alchemy*, exhibition. ${ACCESSED}`,
    url: "https://www.getty.edu/research/exhibitions_events/exhibitions/alchemy/AoA_symbols.pdf",
  },
  yaleAstrology: {
    cite: `Yale University Library. “The Zodiac Man.” *Medical Astrology: Science, Art, and Influence in Early-Modern Europe*, online exhibition. ${ACCESSED}`,
    url: "https://onlineexhibits.library.yale.edu/s/medicalastrology/page/astrological-anatomy",
  },
  copernicus: {
    cite: "Rabin, Sheila. “Nicolaus Copernicus.” *Stanford Encyclopedia of Philosophy*. Revised September 29, 2023.",
    url: "https://plato.stanford.edu/entries/copernicus/",
  },
  grotefend: {
    cite: "Grotefend, Hermann. *Taschenbuch der Zeitrechnung des deutschen Mittelalters und der Neuzeit*. Hannover: Hahnsche Buchhandlung, 1922.",
    url: "https://archive.org/details/taschenbuchderze00grot",
  },
  bartholomew: {
    cite: `EBSCO. “St. Bartholomew’s Day Massacre.” *Research Starters: History*. ${ACCESSED}`,
    url: "https://www.ebsco.com/research-starters/history/st-bartholomews-day-massacre",
  },
  metOffice: {
    cite: `Met Office. “Understanding Equinoxes and Solstices.” ${ACCESSED}`,
    url: "https://weather.metoffice.gov.uk/learn-about/weather/seasons/equinox-and-solstice",
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

/** The sources behind each note, by note id; rim months share one list. */
export const NOTE_SOURCES: Record<string, SourceId[]> = {
  // read straight off the calendar
  "lunar-table": ["object"],
  "moon-hole": ["object"],
  // how the discs work, and where the 16-hour day points
  title: ["dealer"],
  "month-window": ["dealer"],
  "night-window": ["dealer", "peabody"],
  // when each season begins
  "season-wedge": ["metOffice"],
  // the feasts behind the abbreviations, and their dates
  rim: ["grotefend"],
  "rim:Augustus": ["grotefend", "bartholomew"],
};

/** Shared by every planet in the planet-signs note: day order, metals, astrology. */
export const PLANET_SOURCES: SourceId[] = ["cassiusDio", "getty", "ptolemy"];
