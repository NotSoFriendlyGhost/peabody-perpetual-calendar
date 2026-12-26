import { MOON_PHASES, ZODIAC } from "@/data/calendar";
import type { DiscDef, FieldDef, SlotValues } from "@/data/types";

export interface Reading {
  field: FieldDef;
  raw: string | undefined;
  /** Human-readable value, or null when this slot hasn't been transcribed. */
  display: string | null;
}

/**
 * Force text (not emoji) presentation for symbols like ♋ or ♀, so they look
 * engraved rather than like colourful emoji.
 */
export function asText(value: string): string {
  return value.replace(/(\p{Extended_Pictographic})(?!\uFE0F|\uFE0E)/gu, "$1\uFE0E");
}

export function formatValue(field: FieldDef, value: string | undefined): string | null {
  if (value === undefined || value.trim() === "") return null;
  // Line breaks only lay out text inside a window; the readings panel shows one line.
  value = value.replace(/\s*\n\s*/g, " ");
  if (field.key === "phase") return MOON_PHASES.find((p) => p.key === value)?.label ?? value;
  if (field.key === "zodiac") return ZODIAC[value] ? `${asText(value)} ${ZODIAC[value]}` : asText(value);
  return field.unit ? `${asText(value)} ${field.unit}` : asText(value);
}

export function readingsFor(disc: DiscDef, values: SlotValues): Reading[] {
  return disc.fields.map((field) => ({
    field,
    raw: values[field.key],
    display: formatValue(field, values[field.key]),
  }));
}
