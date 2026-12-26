import { describe, expect, it } from "vitest";
import { DISCS } from "@/data/calendar";
import { calendarReducer, initialState, slotOf, valuesOf } from "../calendarState";

describe("calendarReducer", () => {
  it("steps one slot clockwise and counter-clockwise", () => {
    let s = calendarReducer(initialState, { type: "step", disc: "front-outer", direction: 1 });
    expect(s.angles["front-outer"]).toBe(12);
    expect(slotOf(s, "front-outer")).toBe(1);
    s = calendarReducer(s, { type: "step", disc: "front-outer", direction: -1 });
    s = calendarReducer(s, { type: "step", disc: "front-outer", direction: -1 });
    expect(slotOf(s, "front-outer")).toBe(29);
  });

  it("wraps all the way round", () => {
    let s = initialState;
    for (let i = 0; i < 12; i++) s = calendarReducer(s, { type: "step", disc: "back-inner", direction: 1 });
    expect(s.angles["back-inner"]).toBe(360);
    expect(slotOf(s, "back-inner")).toBe(0);
    expect(valuesOf(s, "back-inner").month).toBe("Junius");
  });

  it("snaps a dragged angle to the nearest slot", () => {
    const s = calendarReducer(initialState, { type: "set", disc: "front-inner", angle: 130 });
    expect(s.angles["front-inner"]).toBe(90);
    expect(slotOf(s, "front-inner")).toBe(1);
  });

  it("leaves other discs alone", () => {
    const s = calendarReducer(initialState, { type: "step", disc: "front-inner", direction: 1 });
    expect(s.angles["front-outer"]).toBe(0);
    expect(s.angles["back-inner"]).toBe(0);
  });

  it("flips sides", () => {
    const s = calendarReducer(initialState, { type: "flip" });
    expect(s.side).toBe("back");
    expect(calendarReducer(s, { type: "flip", side: "back" })).toBe(s);
  });
});

describe("day-of-week ring", () => {
  const week = (s: typeof initialState) =>
    ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map((k) => valuesOf(s, "back-dates")[k]);

  it("starts at 31, 1 … 6 as engraved", () => {
    expect(week(initialState)).toEqual(["31", "1", "2", "3", "4", "5", "6"]);
  });

  it("shows later dates when turned counter-clockwise, as in the video", () => {
    let s = initialState;
    for (let i = 0; i < 5; i++) s = calendarReducer(s, { type: "step", disc: "back-dates", direction: -1 });
    expect(week(s)).toEqual(["5", "6", "7", "8", "9", "10", "11"]);
    for (let i = 0; i < 22; i++) s = calendarReducer(s, { type: "step", disc: "back-dates", direction: -1 });
    expect(week(s)).toEqual(["27", "28", "29", "30", "31", "1", "2"]);
  });
});

describe("calendar data", () => {
  it("has one slot entry per slot for every disc", () => {
    for (const disc of Object.values(DISCS)) {
      expect(disc.slots).toHaveLength(disc.slotCount);
    }
  });

  it("only uses declared fields in windows and slots", () => {
    for (const disc of Object.values(DISCS)) {
      const keys = new Set(disc.fields.map((f) => f.key));
      for (const w of disc.windows) {
        const used = w.kind === "circle" ? [w.field] : w.bands.map((b) => b.field);
        for (const k of used) expect(keys.has(k)).toBe(true);
      }
      for (const slot of disc.slots) for (const k of Object.keys(slot)) expect(keys.has(k)).toBe(true);
    }
  });
});
