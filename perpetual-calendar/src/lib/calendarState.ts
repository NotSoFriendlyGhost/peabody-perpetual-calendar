import { DISCS } from "@/data/calendar";
import type { DiscId, Side, SlotValues } from "@/data/types";
import { slotFromAngle, snapAngle } from "./geometry";

export interface CalendarState {
  side: Side;
  /** Cumulative rotation of each disc in degrees (always a whole number of slots). */
  angles: Record<DiscId, number>;
}

export type CalendarAction =
  | { type: "step"; disc: DiscId; direction: 1 | -1 }
  | { type: "set"; disc: DiscId; angle: number }
  | { type: "flip"; side?: Side };

export const initialState: CalendarState = {
  side: "front",
  angles: { "front-outer": 0, "front-inner": 0, "back-inner": 0, "back-dates": 0 },
};

export function stepSize(disc: DiscId): number {
  return 360 / DISCS[disc].slotCount;
}

export function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    case "step": {
      const current = state.angles[action.disc];
      const next = snapAngle(current, stepSize(action.disc)) + action.direction * stepSize(action.disc);
      return { ...state, angles: { ...state.angles, [action.disc]: next } };
    }
    case "set": {
      const next = snapAngle(action.angle, stepSize(action.disc));
      if (next === state.angles[action.disc]) return state;
      return { ...state, angles: { ...state.angles, [action.disc]: next } };
    }
    case "flip": {
      const side = action.side ?? (state.side === "front" ? "back" : "front");
      return side === state.side ? state : { ...state, side };
    }
  }
}

export function slotOf(state: CalendarState, disc: DiscId): number {
  return slotFromAngle(state.angles[disc], DISCS[disc].slotCount);
}

export function valuesOf(state: CalendarState, disc: DiscId): SlotValues {
  return DISCS[disc].slots[slotOf(state, disc)] ?? {};
}
