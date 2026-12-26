"use client";

import { useRef } from "react";
import { DISCS, FACES } from "@/data/calendar";
import type { DiscId, Side } from "@/data/types";
import type { CalendarState } from "@/lib/calendarState";
import { annulusPath, pointAngle, polar } from "@/lib/geometry";
import { fixedNoteAt, noteArea, type NoteId } from "@/lib/notes";
import { NoteOutline } from "./NoteOutline";
import { RotatingDisc, shapePath } from "./RotatingDisc";
import { RotateArrows } from "./RotateArrows";

interface Props {
  side: Side;
  angles: CalendarState["angles"];
  debug: boolean;
  lit: string | null;
  onCommit: (disc: DiscId, angle: number) => void;
  onStep: (disc: DiscId, direction: 1 | -1) => void;
  onPick: (note: NoteId | null) => void;
}

const RIM = 0.993;
const VIEW = 1.17;

/** One side of the calendar, drawn as a single SVG. */
export function CalendarFace({ side, angles, debug, lit, onCommit, onStep, onPick }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const face = FACES[side];
  const p = `cal-${side}`;
  const discs = face.discs.map((id) => DISCS[id]);
  const litArea = noteArea(lit);

  return (
    <svg
      ref={svgRef}
      viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
      className="calendar-face block h-auto w-full touch-none select-none"
      role="group"
      aria-label={`${face.title} of the calendar (${face.subtitle})`}
    >
      <defs>
        {/* concentric silver: looks identical at any rotation */}
        <radialGradient id={`${p}-silver`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d9dbde" />
          <stop offset="0.45" stopColor="#c7cace" />
          <stop offset="0.48" stopColor="#b5b8bd" />
          <stop offset="0.5" stopColor="#ccced2" />
          <stop offset="0.9" stopColor="#bfc2c6" />
          <stop offset="1" stopColor="#9ea2a8" />
        </radialGradient>
        <radialGradient id={`${p}-recess`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#aeb1b6" />
          <stop offset="1" stopColor="#c3c5c8" />
        </radialGradient>
        {/* fixed light: a soft highlight from the upper left */}
        <linearGradient id={`${p}-sheen`} x1="-0.8" y1="-0.9" x2="0.8" y2="0.9" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="0.7" stopColor="#000000" stopOpacity="0.02" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
        </linearGradient>
        <filter id={`${p}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.012" />
        </filter>
        <filter id={`${p}-drop`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.01" dy="0.03" stdDeviation="0.035" floodColor="#000" floodOpacity="0.7" />
        </filter>
        <marker
          id={`${p}-arrowhead`}
          viewBox="0 0 10 10"
          refX="3"
          refY="5"
          markerWidth="3.2"
          markerHeight="3.2"
          orient="auto"
          className="rotate-arrow__head"
        >
          <path d="M0,0 L10,5 L0,10 z" />
        </marker>
        {face.fixed && (
          <clipPath id={`${p}-clip-fixed`}>
            <path d={shapePath(face.fixed)} clipRule="evenodd" />
          </clipPath>
        )}
      </defs>

      {/* the medallion itself */}
      <circle r={RIM} fill={`url(#${p}-silver)`} filter={`url(#${p}-drop)`} />

      {face.fixed && (
        <image
          href={face.image}
          x={-1}
          y={-1}
          width={2}
          height={2}
          clipPath={`url(#${p}-clip-fixed)`}
          pointerEvents="none"
        />
      )}
      {face.fixed && (
        // the title, planet signs and months engraved on the fixed plate: click to translate
        <path
          d={shapePath(face.fixed)}
          fillRule="evenodd"
          className="note-hotspot"
          onClick={(e) => {
            const svg = svgRef.current;
            if (!svg) return;
            const rect = svg.getBoundingClientRect();
            const dx = e.clientX - (rect.left + rect.width / 2);
            const dy = e.clientY - (rect.top + rect.height / 2);
            const units = svg.viewBox.baseVal.width / rect.width;
            onPick(fixedNoteAt(pointAngle(dx, dy), Math.hypot(dx, dy) * units));
          }}
        />
      )}

      {discs.map((disc) => (
        <g key={disc.id}>
          {disc.shape.kind === "disc" && (
            // the smaller plate sits on top of the larger one and casts a slight shadow
            <circle
              r={disc.shape.r + 0.006}
              cy={0.008}
              fill="rgba(0,0,0,0.45)"
              filter={`url(#${p}-shadow)`}
              pointerEvents="none"
            />
          )}
          <RotatingDisc
            disc={disc}
            image={face.image}
            angle={angles[disc.id]}
            svgRef={svgRef}
            idPrefix={p}
            debug={debug}
            lit={lit}
            onCommit={(a) => onCommit(disc.id, a)}
            onStep={(dir) => onStep(disc.id, dir)}
            onPick={onPick}
          />
        </g>
      ))}

      {/* lighting and plate edges stay put while the discs turn */}
      <circle r={RIM} fill={`url(#${p}-sheen)`} pointerEvents="none" />
      <path d={annulusPath(RIM - 0.012, RIM)} fillRule="evenodd" fill="rgba(255,255,255,0.18)" pointerEvents="none" />
      <circle r={RIM} fill="none" stroke="#5d6066" strokeWidth={0.006} pointerEvents="none" />
      {discs.map((disc) =>
        disc.shape.kind === "disc" ? (
          <g key={`edge-${disc.id}`} pointerEvents="none">
            <circle r={disc.shape.r} fill="none" stroke="#3e4046" strokeWidth={0.006} />
            <circle r={disc.shape.r - 0.006} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={0.004} />
          </g>
        ) : null,
      )}

      {/* the open note's outline, when it is engraved on the fixed plate */}
      {face.fixed && litArea?.disc === null && <NoteOutline area={litArea} />}

      {discs.map((disc) => (
        <RotateArrows key={`arrows-${disc.id}`} disc={disc} idPrefix={p} onStep={(dir) => onStep(disc.id, dir)} />
      ))}

      {debug && <DebugGrid />}
    </svg>
  );
}

function DebugGrid() {
  const rings = Array.from({ length: 10 }, (_, i) => (i + 1) / 10);
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <g pointerEvents="none" opacity={0.7}>
      {rings.map((r) => (
        <g key={r}>
          <circle r={r} fill="none" stroke="#00a0ff" strokeWidth={0.002} />
          <text x={0.005} y={-r + 0.025} fontSize={0.025} fill="#0070c0">
            {r.toFixed(1)}
          </text>
        </g>
      ))}
      {spokes.map((a) => {
        const end = polar(a, 1.05);
        const label = polar(a, 1.12);
        return (
          <g key={a}>
            <line x1={0} y1={0} x2={end.x} y2={end.y} stroke="#00b050" strokeWidth={0.002} />
            <text x={label.x} y={label.y} fontSize={0.035} fill="#00b050" textAnchor="middle" dominantBaseline="central">
              {a}°
            </text>
          </g>
        );
      })}
    </g>
  );
}
