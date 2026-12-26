"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import type { DiscDef, DiscShape } from "@/data/types";
import { annulusPath, pointAngle, sectorPath, shortestDelta, slotFromAngle } from "@/lib/geometry";
import { noteArea, noteAt, type NoteId } from "@/lib/notes";
import { NoteOutline } from "./NoteOutline";
import { ENGRAVED_SCALE, WindowOverlay } from "./WindowOverlay";

interface Props {
  disc: DiscDef;
  image: string;
  /** Committed (snapped) cumulative rotation in degrees. */
  angle: number;
  svgRef: RefObject<SVGSVGElement | null>;
  idPrefix: string;
  debug: boolean;
  /** The open note: outlined here if it is engraved on this disc. */
  lit?: string | null;
  onCommit: (angle: number) => void;
  onStep: (direction: 1 | -1) => void;
  /** A click or tap (not a drag) on an inscription. */
  onPick?: (note: NoteId | null) => void;
}

export function shapePath(shape: DiscShape): string {
  return shape.kind === "disc" ? annulusPath(0, shape.r) : annulusPath(shape.r0, shape.r1);
}

/**
 * One turnable disc: the engraving clipped to the disc's shape, plus its
 * windows, inside a group that rotates. Drag it like the real thing, or focus
 * it and use the arrow keys.
 */
export function RotatingDisc({ disc, image, angle, svgRef, idPrefix, debug, lit, onCommit, onStep, onPick }: Props) {
  const drag = useRef<{ pointerId: number; last: number; total: number; note: NoteId | null } | null>(null);
  const [dragTotal, setDragTotal] = useState<number | null>(null);

  const shown = angle + (dragTotal ?? 0);
  const liveSlot = slotFromAngle(shown, disc.slotCount);
  const values = disc.slots[liveSlot] ?? {};
  const clipId = `${idPrefix}-clip-${disc.id}`;
  const apertureId = `${idPrefix}-aperture-${disc.id}`;
  const path = shapePath(disc.shape);
  const { aperture } = disc;
  const litArea = noteArea(lit ?? null);
  // A ring under a fixed plate can only be seen, and grabbed, through its opening.
  const hitPath =
    aperture && disc.shape.kind === "ring"
      ? sectorPath(aperture.start, aperture.end, disc.shape.r0, disc.shape.r1)
      : path;

  function angleAt(e: PointerEvent): number | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return pointAngle(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
  }

  /** The inscription under the pointer, read off the disc as it is turned right now. */
  function noteUnder(e: PointerEvent): NoteId | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const units = svg.viewBox.baseVal.width / rect.width;
    return noteAt(disc, pointAngle(dx, dy) - shown, Math.hypot(dx, dy) * units);
  }

  function handlePointerDown(e: PointerEvent<SVGGElement>) {
    if (e.button !== 0 || drag.current) return;
    const a = angleAt(e);
    if (a === null) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    drag.current = { pointerId: e.pointerId, last: a, total: 0, note: noteUnder(e) };
    setDragTotal(0);
  }

  function handlePointerMove(e: PointerEvent<SVGGElement>) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const a = angleAt(e);
    if (a === null) return;
    d.total += shortestDelta(d.last, a);
    d.last = a;
    setDragTotal(d.total);
  }

  function handlePointerEnd(e: PointerEvent<SVGGElement>) {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    drag.current = null;
    setDragTotal(null);
    onCommit(angle + d.total);
    // barely moved: a click or tap on what is engraved there, not a turn
    if (e.type === "pointerup" && Math.abs(d.total) < 2) onPick?.(d.note);
  }

  function handleKeyDown(e: KeyboardEvent<SVGGElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      onStep(1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      onStep(-1);
    }
  }

  const missing = disc.fields.filter((f) => values[f.key] === undefined).length;
  const valueText =
    `Slot ${liveSlot + 1} of ${disc.slotCount}` +
    (missing === disc.fields.length ? ", not yet transcribed" : missing > 0 ? ", partly transcribed" : "");

  return (
    <g
      className="disc"
      role="slider"
      tabIndex={0}
      aria-label={`${disc.name}: drag or use arrow keys to turn`}
      aria-valuemin={1}
      aria-valuemax={disc.slotCount}
      aria-valuenow={liveSlot + 1}
      aria-valuetext={valueText}
      data-dragging={dragTotal !== null}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onKeyDown={handleKeyDown}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={path} clipRule="evenodd" />
        </clipPath>
        {aperture && (
          <clipPath id={apertureId}>
            <path d={hitPath} />
          </clipPath>
        )}
      </defs>

      <g clipPath={aperture ? `url(#${apertureId})` : undefined}>
        <g className="disc-rotor" data-dragging={dragTotal !== null} style={{ transform: `rotate(${shown}deg)` }}>
          {/* plate surface; concentric, so it looks the same at any angle */}
          <path d={path} fillRule="evenodd" fill={`url(#${idPrefix}-${disc.ringLabels ? "recess" : "silver"})`} />
          {disc.ringLabels ? (
            <RingLabels disc={disc} />
          ) : (
            <image
              href={image}
              x={-1}
              y={-1}
              width={2}
              height={2}
              clipPath={`url(#${clipId})`}
              preserveAspectRatio="xMidYMid meet"
              className="pointer-events-none"
            />
          )}
          <WindowOverlay disc={disc} values={values} debug={debug} idPrefix={idPrefix} image={image} />
          {litArea?.disc === disc.id && <NoteOutline area={litArea} />}
          {debug && <path d={path} fillRule="evenodd" fill="none" stroke="#ff00aa" strokeWidth={0.006} />}
        </g>
      </g>
      {aperture && (
        // bevelled edge of the fixed slot
        <path
          d={hitPath}
          fill="none"
          stroke="#1d1b1f"
          strokeWidth={0.008}
          strokeLinejoin="round"
          pointerEvents="none"
        />
      )}

      {/* hit area + hover/focus ring (rotation-invariant, so outside the rotor) */}
      <path d={hitPath} fillRule="evenodd" fill="transparent" className="disc-hit" />
      <path d={hitPath} fillRule="evenodd" fill="none" className="disc-ring" pointerEvents="none" />
    </g>
  );
}

/** Numbers engraved evenly around a hidden ring, each in its own cell. */
function RingLabels({ disc }: { disc: DiscDef }) {
  if (!disc.ringLabels || disc.shape.kind !== "ring") return null;
  const { labels, start, fontSize = 0.07 } = disc.ringLabels;
  const { r0, r1 } = disc.shape;
  const step = 360 / labels.length;
  const rMid = (r0 + r1) / 2;
  return (
    <g pointerEvents="none">
      {labels.map((label, i) => {
        const a = start + i * step;
        return (
          <g key={i}>
            {/* rotate instead of computing x/y, so server and browser render identical attributes */}
            <line
              x1={0}
              y1={-r0}
              x2={0}
              y2={-r1}
              transform={`rotate(${a - step / 2})`}
              stroke="#2a272b"
              strokeWidth={0.004}
            />
            <text
              transform={`rotate(${a}) translate(0 ${-rMid})`}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={fontSize * ENGRAVED_SCALE}
              className="window-text"
            >
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
