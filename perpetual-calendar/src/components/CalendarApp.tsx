"use client";

import { useReducer, useState, useSyncExternalStore } from "react";
import { FACES } from "@/data/calendar";
import type { Side } from "@/data/types";
import { calendarReducer, initialState } from "@/lib/calendarState";
import { CalendarStage } from "./CalendarStage";
import { InfoPanel } from "./InfoPanel";
import { InscriptionsPanel } from "./InscriptionsPanel";
import { notesFor, type NoteId } from "@/lib/notes";

const noopSubscribe = () => () => {};
const SIDES: Side[] = ["front", "back"];

/** `?debug=1` outlines discs and windows over the engraving for calibration. */
function useDebugFlag(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).has("debug"),
    () => false,
  );
}

/**
 * One screen, no scrolling: a museum-style header band on top, then the
 * readings on the left, the calendar floating on black in the middle, and a
 * column on the right translating the inscriptions.
 */
export function CalendarApp() {
  const [state, dispatch] = useReducer(calendarReducer, initialState);
  const debug = useDebugFlag();
  // the inscription clicked or tapped on the calendar
  const [picked, setPicked] = useState<NoteId | null>(null);
  // annotations off: clicks read nothing, no outlines, the notes column is hidden
  const [annotations, setAnnotations] = useState(true);
  // a note belongs to one side: flipping the calendar puts it away
  const onSide = (n: NoteId | null) => (n && notesFor(state.side).includes(n) ? n : null);
  const selected = annotations ? onSide(picked) : null;

  return (
    <div className="app" data-annotations={annotations ? "on" : "off"}>
      <header className="masthead">
        <div className="masthead__inner">
          <div className="masthead__main">
            <div>
              <h1 className="masthead__title">Perpetual Calendar</h1>
              <p className="masthead__subtitle">
                <em>Calendarium Perpetuum</em> · Germany, c. 1580 · engraved silver
              </p>
            </div>
            <div className="masthead__controls">
            <nav role="tablist" aria-label="Side of the calendar" className="side-nav">
              {SIDES.map((side) => {
                const face = FACES[side];
                const active = state.side === side;
                return (
                  <button
                    key={side}
                    role="tab"
                    aria-selected={active}
                    aria-controls={`face-${side}`}
                    onClick={() => dispatch({ type: "flip", side })}
                    className="side-nav__btn"
                  >
                    <span className="side-nav__label">{face.title}</span>
                    <span className="side-nav__sub">{face.subtitle}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              role="switch"
              aria-checked={annotations}
              onClick={() => setAnnotations((on) => !on)}
              className="annot-toggle"
            >
              <span className="annot-toggle__track" aria-hidden="true">
                <span className="annot-toggle__knob" />
              </span>
              <span>
                <span className="side-nav__label">Annotations</span>
                <span className="side-nav__sub">{annotations ? "On · click to read" : "Off"}</span>
              </span>
            </button>
            </div>
          </div>
        </div>
      </header>

      <main className="stage">
        <div className="stage__inner">
          <InfoPanel state={state} />
          <div className="stage__disc">
            <CalendarStage
              state={state}
              debug={debug}
              lit={selected}
              onPick={(n) => annotations && n && setPicked(n)}
              onCommit={(disc, angle) => dispatch({ type: "set", disc, angle })}
              onStep={(disc, direction) => dispatch({ type: "step", disc, direction })}
            />
          </div>
          <div className="stage__notes" data-open={selected !== null} data-off={!annotations || undefined} inert={!annotations}>
            <InscriptionsPanel
              state={state}
              shown={selected}
              selected={selected}
              onSelect={setPicked}
            />
          </div>
        </div>
      </main>

      <p className="hint">
        <span className="hint__long">
          Drag a disc to turn it, or press the curved arrows.
          {annotations ? " Click any engraving to read it in English." : " Annotations are off."}
        </span>
        <span className="hint__short">
          Drag a disc to turn it{annotations ? " · tap an engraving to translate it." : "."}
        </span>
      </p>
    </div>
  );
}
