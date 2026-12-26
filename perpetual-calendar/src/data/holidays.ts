/**
 * Saints' days and Christian holidays engraved under each month, following the
 * seller's transcription (sellerinfo.pdf), checked letter by letter against the Peabody photographs
 * (YPM HST 400862, images 018 and 027). Feast names and dates follow Grotefend's Taschenbuch der
 * Zeitrechnung (1922); see data/sources.ts.
 */

export interface Holiday {
  day: number;
  engraved: string;
  english: string;
}

export interface MonthInfo {
  latin: string;
  english: string;
  side: "front" | "back";
  holidays: Holiday[];
}

export const MONTHS: MonthInfo[] = [
  {
    latin: "Januarius",
    english: "January",
    side: "front",
    holidays: [
      { day: 1, engraved: "Neü Jahr", english: "New Year’s Day" },
      { day: 6, engraved: "Heil. 3 König", english: "Epiphany (the Three Kings)" },
      { day: 25, engraved: "Pauli beck.", english: "Conversion of St Paul" },
    ],
  },
  {
    latin: "Februarius",
    english: "February",
    side: "front",
    holidays: [
      { day: 2, engraved: "Maria Liechtm.", english: "Candlemas (Purification of Mary)" },
      { day: 22, engraved: "Petri Stulfeir", english: "Chair of St Peter" },
      { day: 24, engraved: "Mathias", english: "St Matthias, apostle" },
    ],
  },
  {
    latin: "Martius",
    english: "March",
    side: "front",
    holidays: [
      { day: 12, engraved: "Gregorius", english: "St Gregory the Great" },
      { day: 25, engraved: "Maria Verkündigung", english: "Annunciation" },
    ],
  },
  {
    latin: "Aprilis",
    english: "April",
    side: "front",
    holidays: [
      { day: 23, engraved: "Georgius", english: "St George" },
      { day: 25, engraved: "Marcus Evangelist", english: "St Mark the Evangelist" },
    ],
  },
  {
    latin: "Mayus",
    english: "May",
    side: "front",
    holidays: [
      { day: 1, engraved: "Phil. Jacobi", english: "Sts Philip and James" },
      { day: 3, engraved: "† Erfindung", english: "Finding of the True Cross" },
      { day: 25, engraved: "Urbanus", english: "St Urban" },
    ],
  },
  {
    latin: "Junius",
    english: "June",
    side: "front",
    holidays: [
      { day: 8, engraved: "Medardus", english: "St Medard" },
      { day: 24, engraved: "Joh. Täuffer", english: "St John the Baptist" },
      { day: 29, engraved: "Pet. Pauli", english: "Sts Peter and Paul" },
    ],
  },
  {
    latin: "Julius",
    english: "July",
    side: "back",
    holidays: [
      { day: 2, engraved: "Maria Heim.", english: "Visitation of Mary" },
      { day: 22, engraved: "Maria Magdal.", english: "St Mary Magdalene" },
      { day: 25, engraved: "Jacobus", english: "St James the Great" },
    ],
  },
  {
    latin: "Augustus",
    english: "August",
    side: "back",
    holidays: [
      { day: 10, engraved: "Laurentius", english: "St Lawrence, martyr" },
      { day: 15, engraved: "Mar. Himelf.", english: "Assumption of Mary" },
      {
        day: 24,
        engraved: "Bartholo.",
        english: "St Bartholomew (also the date of the 1572 massacre in Paris)",
      },
    ],
  },
  {
    latin: "September",
    english: "September",
    side: "back",
    holidays: [
      { day: 8, engraved: "Maria Geb.", english: "Nativity of Mary" },
      { day: 21, engraved: "Matheus", english: "St Matthew, apostle" },
      { day: 29, engraved: "Michaelis", english: "Michaelmas (St Michael)" },
    ],
  },
  {
    latin: "October",
    english: "October",
    side: "back",
    holidays: [
      { day: 16, engraved: "Gallus", english: "St Gall" },
      { day: 28, engraved: "Simon Juda", english: "Sts Simon and Jude" },
    ],
  },
  {
    latin: "November",
    english: "November",
    side: "back",
    holidays: [
      { day: 1, engraved: "Aller Heilig.", english: "All Saints" },
      { day: 10, engraved: "Martinus", english: "St Martin of Tours" },
      { day: 30, engraved: "Andreas", english: "St Andrew" },
    ],
  },
  {
    latin: "December",
    english: "December",
    side: "back",
    holidays: [
      { day: 21, engraved: "Thomas", english: "St Thomas the Apostle" },
      { day: 25, engraved: "Christag", english: "Christmas Day" },
      { day: 27, engraved: "Joh. Evan.", english: "St John the Evangelist" },
    ],
  },
];

/** Look up a month by its engraved Latin name (case-insensitive). */
export function findMonth(latin: string | undefined): MonthInfo | undefined {
  if (!latin) return undefined;
  const key = latin.trim().toLowerCase();
  return MONTHS.find((m) => m.latin.toLowerCase() === key || m.english.toLowerCase() === key);
}
