import type { DiscDef, SectorWindow, CircleWindow, SlotValues } from "@/data/types";
import { polar, sectorPath, arcPath } from "@/lib/geometry";
import { asText } from "@/lib/readings";
import { isMoonPhase, MoonPhaseShadow } from "./MoonPhase";

/** The engraved script runs a little small, so window text is drawn larger than its nominal size. */
export const ENGRAVED_SCALE = 1.15;

interface Props {
  disc: DiscDef;
  values: SlotValues;
  debug: boolean;
  idPrefix: string;
  /** The disc's engraving (not used by the windows at the moment). */
  image?: string;
}

/**
 * The openings cut into a disc. They are drawn inside the disc's rotating
 * group, so they travel with the disc just like the real cut-outs do.
 */
export function WindowOverlay({ disc, values, debug, idPrefix }: Props) {
  return (
    <g pointerEvents="none">
      {disc.windows.map((w) =>
        w.kind === "sector" ? (
          <SectorWindowView key={w.id} w={w} values={values} debug={debug} idPrefix={idPrefix} />
        ) : (
          <CircleWindowView key={w.id} w={w} values={values} debug={debug} />
        ),
      )}
    </g>
  );
}

function SectorWindowView({
  w,
  values,
  debug,
  idPrefix,
}: {
  w: SectorWindow;
  values: SlotValues;
  debug: boolean;
  idPrefix: string;
}) {
  const mid = (w.start + w.end) / 2;
  const outline = sectorPath(w.start, w.end, w.r0, w.r1);
  const placeholderCount = w.bands.filter((b) => values[b.field] === undefined).length;
  const allMissing = placeholderCount === w.bands.length;

  return (
    <g className="calendar-window" opacity={debug ? 0.55 : 1}>
      {/* the plate seen through the opening */}
      <path d={outline} fill={`url(#${idPrefix}-recess)`} />
      {/* bevelled edge of the cut */}
      <path d={outline} fill="none" stroke="#1d1b1f" strokeWidth={0.008} strokeLinejoin="round" />
      <path
        d={outline}
        fill="none"
        stroke={allMissing ? "#7a6a45" : "transparent"}
        strokeWidth={0.004}
        strokeDasharray="0.015 0.012"
        transform="scale(0.985)"
      />
      {w.bands.map((band, i) => {
        const value = values[band.field];
        const rMid = (band.r0 + band.r1) / 2;
        const size = ENGRAVED_SCALE * (band.fontSize ?? Math.min((band.r1 - band.r0) * 0.78, 0.08));
        const divider =
          i > 0 ? (
            <path
              d={arcPath(w.start, w.end, band.r1)}
              fill="none"
              stroke="#2a272b"
              strokeWidth={0.004}
            />
          ) : null;
        if (band.curved && value !== undefined) {
          return (
            <g key={band.field}>
              {divider}
              <CurvedLines
                lines={asText(value).split("\n")}
                w={w}
                r0={band.r0}
                r1={band.r1}
                size={size}
                idBase={`${idPrefix}-${w.id}-${band.field}`}
              />
            </g>
          );
        }
        return (
          <g key={band.field}>
            {divider}
            <text
              transform={`rotate(${mid}) translate(0 ${-rMid})`}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={size}
              className={value === undefined ? "window-text window-text--missing" : "window-text"}
            >
              {value === undefined
                ? "?"
                : asText(value)
                    .split("\n")
                    .map((line, j, lines) => (
                      <tspan key={j} x={0} dy={j === 0 ? -((lines.length - 1) / 2) * size * 1.2 : size * 1.2}>
                        {line}
                      </tspan>
                    ))}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/**
 * Lines of text set along arcs centred on the disc, spread evenly across the
 * band, outermost line first. A clockwise arc keeps the tops of the letters
 * pointing away from the centre, as the engraver cut them.
 */
function CurvedLines({
  lines,
  w,
  r0,
  r1,
  size,
  idBase,
}: {
  lines: string[];
  w: SectorWindow;
  r0: number;
  r1: number;
  size: number;
  idBase: string;
}) {
  const pitch = (r1 - r0) / lines.length;
  return (
    <>
      {lines.map((line, i) => {
        const r = r1 - (i + 0.5) * pitch;
        const id = `${idBase}-arc${i}`;
        return (
          <g key={i}>
            <path id={id} d={arcPath(w.start, w.end, r)} fill="none" />
            <text fontSize={size} dominantBaseline="central" textAnchor="middle" className="window-text">
              <textPath href={`#${id}`} startOffset="50%">
                {line}
              </textPath>
            </text>
          </g>
        );
      })}
    </>
  );
}

function CircleWindowView({ w, values, debug }: { w: CircleWindow; values: SlotValues; debug: boolean }) {
  const { x, y } = polar(w.angle, w.r);
  const value = values[w.field];
  return (
    <g transform={`translate(${x} ${y}) rotate(${w.angle})`} opacity={debug ? 0.55 : 1}>
      {isMoonPhase(value) ? (
        // the engraved moon face shows through; shade the part that is dark tonight
        <MoonPhaseShadow phase={value} r={w.radius * 0.93} />
      ) : (
        <>
          <circle r={w.radius * 0.93} fill="rgba(40, 36, 30, 0.35)" />
          <circle r={w.radius * 0.93} fill="none" stroke="#7a6a45" strokeWidth={0.004} strokeDasharray="0.015 0.012" />
          <text textAnchor="middle" dominantBaseline="central" fontSize={0.09} className="window-text window-text--missing">
            ?
          </text>
        </>
      )}
    </g>
  );
}
