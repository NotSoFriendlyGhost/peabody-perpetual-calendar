import { useState, type ReactNode } from "react";
import { MOON_PHASES, ZODIAC } from "@/data/calendar";
import { findMonth } from "@/data/holidays";
import { PLANET_DAYS, readSeason, SUN_LABELS, type SplitLabel } from "@/data/inscriptions";
import { NOTE_SOURCES, PLANET_SOURCES, SOURCES, type SourceId } from "@/data/sources";
import { valuesOf, type CalendarState } from "@/lib/calendarState";
import { noteLabel, notesFor, type NoteId } from "@/lib/notes";
import { asText } from "@/lib/readings";
import { isMoonPhase, MoonIcon } from "./MoonPhase";

interface Props {
  state: CalendarState;
  /** The note to show: the one picked. */
  shown: NoteId | null;
  /** The note clicked or tapped, which stays until closed. */
  selected: NoteId | null;
  onSelect: (note: NoteId | null) => void;
}

/**
 * What the engraving says, in English, one inscription at a time: click or
 * tap a part of the calendar (or pick from the list) to read it. Set like the
 * readings on the left, and updated live as the discs turn.
 */
export function InscriptionsPanel({ state, shown, selected, onSelect }: Props) {
  return (
    <aside className="info notes" aria-label="Inscriptions in English">
      <p className="notes__title">What the engraving says</p>
      <div aria-live="polite">
        {shown ? (
          <section className="info__section notes__item">
            <div className="notes__head">
              <p className="info__eyebrow">{noteLabel(shown)}</p>
              {selected && (
                <button type="button" className="notes__close" onClick={() => onSelect(null)} aria-label="Close">
                  ✕
                </button>
              )}
            </div>
            <NoteBody id={shown} state={state} />
            {shown !== "dates-slot" && <Sources ids={sourcesFor(shown)} />}
          </section>
        ) : (
          <Picker state={state} onSelect={onSelect} />
        )}
      </div>
    </aside>
  );
}

/** Nothing picked yet: how to use it, and every inscription on this side as a shortcut. */
function Picker({ state, onSelect }: { state: CalendarState; onSelect: (note: NoteId) => void }) {
  return (
    <section className="info__section">
      <p className="notes__why notes__intro">
        Select any window, label or month on the calendar to read its inscription in English.
      </p>
      <ul className="notes__list">
        {notesFor(state.side).map((id) => (
          <li key={id}>
            <button type="button" className="notes__pick" onClick={() => onSelect(id)}>
              <span className="notes__pick-label">{noteLabel(id)}</span>
              <span className="notes__engraved notes__pick-engraved" lang="de">
                {PREVIEW[id] ?? id.replace(/^rim:/, "")}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A taste of the engraved words for each entry in the list. */
const PREVIEW: Record<NoteId, string> = {
  "lunar-table": "Der ☾ ist tag alt",
  "moon-hole": "Ætas Lune",
  "season-wedge": "Die vier Jahrszeiten",
  title: "Calendarium Perpetuum",
  "month-window": "Die Monat des Jahrs",
  "night-window": "Sonnen Vndergang",
  "dates-slot": "☉ ☾ ♂ ☿ ♃ ♀ ♄",
};

function NoteBody({ id, state }: { id: NoteId; state: CalendarState }) {
  const moon = valuesOf(state, "front-outer");
  const sun = valuesOf(state, "back-inner");

  if (id.startsWith("rim:")) return <RimMonth latin={id.slice(4)} />;

  switch (id) {
    case "lunar-table": {
      const minutes = moon.minutes && moon.minutes !== "0" ? ` and ${moon.minutes} minutes` : "";
      return (
        <>
          <Engraved>
            Der ☾ ist {moon.lunarDay ?? "…"} tag alt, scheinet {moon.hours ?? "…"} Stund und {moon.minutes ?? "…"}{" "}
            minuten
          </Engraved>
          <English>
            “The moon is {moon.lunarDay ?? "…"} days old and shines for {moon.hours ?? "…"} hours{minutes}.”
          </English>
          <Why>
            The moon’s age is counted in days from the new moon. On this calendar, moonlight grows by 48 minutes a
            night, up to 12 hours at the full moon.
          </Why>
        </>
      );
    }

    case "moon-hole": {
      const phase = moon.phase;
      const label = MOON_PHASES.find((p) => p.key === phase)?.label;
      const day = Number(moon.lunarDay);
      const toFull = day && day < 15 ? `${15 - day} days to full moon` : day > 15 ? `${30 - day} days to new moon` : "";
      return (
        <>
          <Engraved>Ætas Lune</Engraved>
          <English>“The age of the moon” (Latin)</English>
          <div className="notes__gap" />
          <p className="notes__english notes__phase">
            {isMoonPhase(phase) && <MoonIcon phase={phase} size={18} />} {label ?? "…"}
            {day ? ` · day ${day} of 30` : ""}
          </p>
          {toFull && <Why>{toFull}.</Why>}
          <Why>
            The engraved face shows the full moon, and the shading marks the part of the moon that is dark on this
            day.
          </Why>
          <Why>
            On the silver original, a hidden disc turns behind this opening. It shows the moon’s face at full moon,
            a starry sky at new moon, and plain or hatched silver in between.
          </Why>
        </>
      );
    }

    case "season-wedge": {
      const raw = valuesOf(state, "front-inner").season?.replace(/\s*\n\s*/g, " ");
      const season = readSeason(raw);
      return (
        <>
          <Engraved>Die vier Jahrszeiten</Engraved>
          <English>“The four seasons”</English>
          <div className="notes__gap" />
          <Engraved>{raw ?? "…"}</Engraved>
          <English>“{season ? season.sentence : "…"}.”</English>
          {season && (
            <Why>
              {season.season} begins at {season.why}. The small inner disc turns on its own, separate from the
              months.
            </Why>
          )}
        </>
      );
    }

    case "title":
      return (
        <>
          <Engraved>Calendarium Perpetuum</Engraved>
          <English>“Perpetual calendar” (Latin)</English>
          <Why>Its discs can be set for any year.</Why>
        </>
      );

    case "month-window": {
      const month = findMonth(sun.month);
      const zodiac = sun.zodiac ? ZODIAC[sun.zodiac] : undefined;
      return (
        <>
          <dl className="notes__pairs">
            <Pair engraved={split(SUN_LABELS.month, `${sun.month ?? "…"} ${sun.days ?? ""}`)}>
              Month of the year · {month?.english ?? sun.month ?? "…"}, {sun.days ?? "…"} days
            </Pair>
            <Pair engraved={split(SUN_LABELS.zodiac, sun.zodiac ? asText(sun.zodiac) : "…")}>
              Course of the sun · {zodiac ?? "…"}
            </Pair>
            <Pair engraved={split(SUN_LABELS.sunrise, sun.sunrise)}>Sunrise · {sun.sunrise ?? "…"} o’clock</Pair>
            <Pair engraved={split(SUN_LABELS.dayLength, sun.dayLength)}>
              Length of the day · {sun.dayLength ?? "…"} hours
            </Pair>
          </dl>
          <Why>
            Each label is split by the window, so the words on either side read together with the number between
            them. The sun disc turns one month at a time, carrying the sun through the twelve signs of the zodiac.
          </Why>
        </>
      );
    }

    case "night-window":
      return (
        <>
          <dl className="notes__pairs">
            <Pair engraved={split(SUN_LABELS.sunset, sun.sunset)}>Sunset · {sun.sunset ?? "…"} o’clock</Pair>
            <Pair engraved={split(SUN_LABELS.nightLength, sun.nightLength)}>
              Length of the night · {sun.nightLength ?? "…"} hours
            </Pair>
          </dl>
          <Why>
            This window reads the same way as the sun window. Day and night always add up to 24 hours. A
            sixteen-hour midsummer day matches the latitude of Nuremberg, where the calendar was probably made.
          </Why>
        </>
      );

    case "dates-slot":
      return <PlanetDays />;

    default:
      return null;
  }
}

/** The seven planet signs over the weekdays: pick one to read about it. */
function PlanetDays() {
  const [at, setAt] = useState(0);
  const p = PLANET_DAYS[at];
  return (
    <>
      <div className="notes__planets" role="tablist" aria-label="Planets of the weekdays">
        {PLANET_DAYS.map((q, i) => (
          <button
            key={q.symbol}
            type="button"
            role="tab"
            aria-selected={i === at}
            className="notes__planet"
            onClick={() => setAt(i)}
            title={`${q.planet}: ${q.day}`}
          >
            <span className="notes__planet-sym">{asText(q.symbol)}</span>
            <span className="notes__planet-day">{q.day.slice(0, 3)}</span>
          </button>
        ))}
      </div>
      <div className="notes__gap" />
      <p className="notes__english notes__planet-title">
        <span className="notes__planet-big">{asText(p.symbol)}</span> {p.planet} · {p.day}
      </p>
      <dl className="notes__pairs notes__planet-facts">
        <Fact term="Latin">{p.latin}</Fact>
        <Fact term="German">{p.german}</Fact>
        <Fact term="Metal">{p.metal}</Fact>
      </dl>
      <Why>{p.names}</Why>
      <Why>{p.lore}</Why>
      <Why>Each hour was ruled by a planet in turn, and the planet ruling a day’s first hour gave the day its name.</Why>
      <Sources ids={[...p.sources, ...PLANET_SOURCES]} />
    </>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div>
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** A month name on the rim, with the saints’ days engraved beside it. */
function RimMonth({ latin }: { latin: string }) {
  const month = findMonth(latin);
  if (!month) return <Engraved>{latin}</Engraved>;
  return (
    <>
      <Engraved>{month.latin}</Engraved>
      <English>“{month.english}” (Latin)</English>
      <dl className="notes__pairs notes__pairs--saints">
        {month.holidays.map((h) => (
          <Pair key={`${h.day}-${h.engraved}`} engraved={`${h.day} ${h.engraved}`}>
            {h.english}
          </Pair>
        ))}
      </dl>
      <Why>Feast days and holidays.</Why>
    </>
  );
}

/** The sources behind a note; rim months share a list unless one has its own. */
function sourcesFor(id: NoteId): SourceId[] {
  return NOTE_SOURCES[id] ?? (id.startsWith("rim:") ? NOTE_SOURCES.rim : []);
}

/** The note's sources, folded away under a small "Sources" line. */
/** A citation, with text between asterisks set in italics. */
function Cite({ text }: { text: string }) {
  return (
    <>
      {text.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}
    </>
  );
}

function Sources({ ids }: { ids: SourceId[] }) {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return null;
  return (
    <details className="notes__sources">
      <summary>Sources ({unique.length})</summary>
      <ol>
        {unique.map((id) => {
          const s: { cite: string; url?: string } = SOURCES[id];
          return (
            <li key={id}>
              <Cite text={s.cite} />
              {s.url && (
                <>
                  {" "}
                  <a href={s.url} target="_blank" rel="noreferrer">
                    Link
                  </a>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </details>
  );
}

/** A label read across its window: "Sonnen 4½ Auffgang". */
function split(label: SplitLabel, value: string | undefined): string {
  return `${label.before} ${value?.trim() || "…"} ${label.after}`;
}

function Engraved({ children }: { children: ReactNode }) {
  return (
    <p className="notes__engraved" lang="de">
      {children}
    </p>
  );
}

function English({ children }: { children: ReactNode }) {
  return <p className="notes__english">{children}</p>;
}

function Why({ children }: { children: ReactNode }) {
  return <p className="notes__why">{children}</p>;
}

function Pair({ engraved, children }: { engraved: string; children: ReactNode }) {
  return (
    <div>
      <dt className="notes__engraved" lang="de">
        {engraved}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
