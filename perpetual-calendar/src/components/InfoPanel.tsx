import { DISCS, MOON_PHASES, WEEKDAYS, ZODIAC } from "@/data/calendar";
import { readSeason } from "@/data/inscriptions";
import type { DiscId, Side } from "@/data/types";
import { valuesOf, type CalendarState } from "@/lib/calendarState";
import { asText, formatValue } from "@/lib/readings";
import { isMoonPhase, MoonIcon } from "./MoonPhase";

/** English names for the Latin months engraved in the sun disc's window. */
const MONTHS_EN: Record<string, string> = {
  Januarius: "January",
  Februarius: "February",
  Martius: "March",
  Aprilis: "April",
  Maius: "May",
  Mayus: "May",
  Junius: "June",
  Julius: "July",
  Augustus: "August",
  September: "September",
  October: "October",
  November: "November",
  December: "December",
};

/** Show a value from a disc, formatted the way its field defines (units, symbols). */
function show(state: CalendarState, disc: DiscId, key: string): string {
  const field = DISCS[disc].fields.find((f) => f.key === key);
  const value = valuesOf(state, disc)[key];
  return (field && formatValue(field, value)) ?? "—";
}

/**
 * What the calendar reads right now, for both sides at once. Sections on the
 * side facing away are dimmed, so it is clear which ones the visible face sets.
 */
export function InfoPanel({ state }: { state: CalendarState }) {
  const sun = valuesOf(state, "back-inner");
  const moon = valuesOf(state, "front-outer");
  const season = valuesOf(state, "front-inner").season?.replace(/\s*\n\s*/g, " ");
  const seasonEn = readSeason(season);
  const dates = valuesOf(state, "back-dates");

  // The weekday of the 1st: read it off directly when the 1 is in the slot. Otherwise
  // all seven dates belong to one month, so date d on weekday j puts the 1st on j - (d - 1).
  const firstIdx = (() => {
    const one = WEEKDAYS.findIndex((w) => dates[w.key] === "1");
    if (one >= 0) return one;
    const d = Number(dates[WEEKDAYS[0].key]);
    return d ? (((0 - (d - 1)) % 7) + 7) % 7 : -1;
  })();

  const latinMonth = sun.month ?? "";
  const phase = moon.phase;
  const phaseLabel = MOON_PHASES.find((p) => p.key === phase)?.label;
  // Each section is named so the phone layout can arrange it in a grid.
  const dim = (side: Side, name: string) =>
    `info__section info__section--${name}${state.side === side ? "" : " info__section--away"}`;

  return (
    <aside className="info" aria-label="Current readings" aria-live="polite">
      <section className={dim("back", "month")}>
        <p className="info__eyebrow">Month</p>
        <p className="info__headline">{MONTHS_EN[latinMonth] ?? latinMonth}</p>
        <p className="info__sub">
          {MONTHS_EN[latinMonth] !== latinMonth && (
            <>
              <em>{latinMonth}</em> ·{" "}
            </>
          )}
          {sun.days} days · {sun.zodiac && asText(sun.zodiac)} {ZODIAC[sun.zodiac ?? ""]}
        </p>
      </section>

      <section className={dim("back", "week")}>
        <p className="info__eyebrow">Week</p>
        <ol className="info__week">
          {WEEKDAYS.map((w) => (
            <li key={w.key} title={w.day}>
              <span className="info__week-sym">{asText(w.symbol)}</span>
              <span className="info__week-date">{dates[w.key]}</span>
            </li>
          ))}
        </ol>
        {firstIdx >= 0 && <p className="info__note">The 1st falls on a {WEEKDAYS[firstIdx].day}</p>}
      </section>

      <section className={dim("back", "sun")}>
        <p className="info__eyebrow">Sun</p>
        <dl className="info__rows">
          <div>
            <dt>Sunrise</dt>
            <dd>{show(state, "back-inner", "sunrise")}</dd>
          </div>
          <div>
            <dt>Sunset</dt>
            <dd>{show(state, "back-inner", "sunset")}</dd>
          </div>
          <div>
            <dt>Daylight</dt>
            <dd>{show(state, "back-inner", "dayLength")}</dd>
          </div>
          <div>
            <dt>Night</dt>
            <dd>{show(state, "back-inner", "nightLength")}</dd>
          </div>
        </dl>
      </section>

      <section className={dim("front", "moon")}>
        <p className="info__eyebrow">Moon</p>
        <dl className="info__rows">
          <div>
            <dt>Phase</dt>
            <dd>
              {isMoonPhase(phase) && <MoonIcon phase={phase} size={15} />} {phaseLabel ?? "—"}
            </dd>
          </div>
          <div>
            <dt>Age</dt>
            <dd>{show(state, "front-outer", "lunarDay")}</dd>
          </div>
          <div>
            <dt>Moonlight</dt>
            <dd>
              {moon.hours ?? "—"} h {moon.minutes ?? "0"} min
            </dd>
          </div>
        </dl>
      </section>

      <section className={dim("front", "season")}>
        <p className="info__eyebrow">Season</p>
        <p className="info__value">{seasonEn ? `${seasonEn.season} begins in ${seasonEn.month}` : "—"}</p>
        {season && <p className="info__engraved">{season}</p>}
      </section>
    </aside>
  );
}
