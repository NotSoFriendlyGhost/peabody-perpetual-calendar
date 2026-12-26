import { describe, expect, it } from "vitest";
import {
  mod,
  nearestToTop,
  pointAngle,
  polar,
  shortestDelta,
  slotFromAngle,
  snapAngle,
} from "../geometry";

describe("mod", () => {
  it("is always non-negative", () => {
    expect(mod(-1, 30)).toBe(29);
    expect(mod(31, 30)).toBe(1);
    expect(mod(-60, 30)).toBe(0);
  });
});

describe("pointAngle", () => {
  it("measures clockwise from 12 o'clock", () => {
    expect(pointAngle(0, -1)).toBeCloseTo(0);
    expect(pointAngle(1, 0)).toBeCloseTo(90);
    expect(pointAngle(0, 1)).toBeCloseTo(180);
    expect(pointAngle(-1, 0)).toBeCloseTo(-90);
  });

  it("round-trips with polar()", () => {
    for (const a of [0, 30, 95, 179, -120]) {
      const p = polar(a, 0.7);
      expect(pointAngle(p.x, p.y)).toBeCloseTo(a);
    }
  });
});

describe("shortestDelta", () => {
  it("takes the short way across the ±180° seam", () => {
    expect(shortestDelta(170, -170)).toBe(20);
    expect(shortestDelta(-170, 170)).toBe(-20);
    expect(shortestDelta(10, 350)).toBe(-20);
  });
});

describe("snapping and slots", () => {
  it("snaps to the nearest step", () => {
    expect(snapAngle(17, 12)).toBe(12);
    expect(snapAngle(19, 12)).toBe(24);
    expect(snapAngle(-5, 12)).toBe(0);
    expect(Object.is(snapAngle(-5, 12), -0)).toBe(false);
  });

  it("maps cumulative angles to wrapped slot numbers", () => {
    expect(slotFromAngle(0, 30)).toBe(0);
    expect(slotFromAngle(12, 30)).toBe(1);
    expect(slotFromAngle(-12, 30)).toBe(29);
    expect(slotFromAngle(360 + 24, 30)).toBe(2);
    expect(slotFromAngle(-720 - 30, 12)).toBe(11);
    expect(slotFromAngle(91, 4)).toBe(1);
  });
});

describe("nearestToTop", () => {
  const months = [
    { name: "a", angle: 53 },
    { name: "b", angle: 100 },
    { name: "c", angle: 300 },
  ];
  it("accounts for the plate's rotation", () => {
    expect(nearestToTop(months, 0).name).toBe("a");
    expect(nearestToTop(months, -96).name).toBe("b");
    expect(nearestToTop(months, 60).name).toBe("c");
    expect(nearestToTop(months, 60 + 720).name).toBe("c");
  });
});
