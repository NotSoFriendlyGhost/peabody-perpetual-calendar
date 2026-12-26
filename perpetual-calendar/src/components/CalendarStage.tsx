"use client";

import type { DiscId, Side } from "@/data/types";
import type { CalendarState } from "@/lib/calendarState";
import type { NoteId } from "@/lib/notes";
import { CalendarFace } from "./CalendarFace";

interface Props {
  state: CalendarState;
  debug: boolean;
  lit: string | null;
  onCommit: (disc: DiscId, angle: number) => void;
  onStep: (disc: DiscId, direction: 1 | -1) => void;
  onPick: (note: NoteId | null) => void;
}

const SIDES: Side[] = ["front", "back"];

/** The medallion, front and back, flipping in 3D. Sized to fit the space it is given. */
export function CalendarStage({ state, debug, lit, onCommit, onStep, onPick }: Props) {
  return (
    <div className="flip-scene">
      <div className="flip-card" data-side={state.side}>
        {SIDES.map((side) => (
          <div
            key={side}
            id={`face-${side}`}
            role="tabpanel"
            className={`flip-face flip-face--${side}`}
            aria-hidden={state.side !== side}
            inert={state.side !== side}
          >
            <CalendarFace side={side} angles={state.angles} debug={debug} lit={lit} onCommit={onCommit} onStep={onStep} onPick={onPick} />
          </div>
        ))}
      </div>
    </div>
  );
}
