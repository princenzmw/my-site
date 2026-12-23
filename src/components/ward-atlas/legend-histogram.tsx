"use client";

import * as React from "react";
import { fmt, fmtCompact, METRICS, RAMPS, type ColorResult, type MetricKey, type RampKey, type ScaleMode } from "@/lib/ward-atlas";

interface LegendHistogramProps {
  metric: MetricKey;
  scaleMode: ScaleMode;
  ramp: RampKey;
  colorResult: ColorResult | null;
  hoveredBin: number;
  onHoverBin: (bin: number) => void;
  rightCollapsed: boolean;
}

export function LegendHistogram({
  metric,
  scaleMode,
  ramp,
  colorResult,
  hoveredBin,
  onHoverBin,
  rightCollapsed,
}: LegendHistogramProps) {
  const mInfo = METRICS[metric];
  const colors = RAMPS[ramp].colors;
  const [hoverNote, setHoverNote] = React.useState<string | null>(null);

  const modeLabel =
    scaleMode === "domain" ? "Domain breaks" : scaleMode === "quantile" ? "Quantile (6-bin)" : "Log continuous";

  return (
    <div
      aria-label="Choropleth legend"
      className={`fixed bottom-3 z-[26] hidden w-[332px] rounded-[14px] border border-slate-900/12 bg-white/85 px-3.5 py-2.5 shadow-xl backdrop-blur-xl transition-[right] duration-300 dark:border-sky-300/16 dark:bg-[#081122]/80 lg:block ${
        rightCollapsed ? "right-[60px]" : "right-3"
      }`}
    >
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-[11.5px] font-bold text-slate-900 dark:text-[#eaf2ff]">
          {mInfo.label}
        </span>
        <span className="text-[10px] text-slate-500 dark:text-[#6d85a6]">{modeLabel}</span>
      </div>

      {scaleMode === "log" && colorResult ? (
        <>
          <div
            className="my-1.5 h-2.5 rounded"
            style={{ background: `linear-gradient(90deg, ${colors.join(",")})` }}
          />
          <div className="flex justify-between font-mono text-[10px] tabular-nums text-slate-600 dark:text-[#9db2cf]">
            <span>{fmtCompact(Math.pow(10, colorResult.logMin))}</span>
            <span>{fmtCompact(Math.pow(10, (colorResult.logMin + colorResult.logMax) / 2))}</span>
            <span>{fmtCompact(Math.pow(10, colorResult.logMax))}</span>
          </div>
          <p className="mt-1.5 min-h-[13px] text-[10px] text-slate-500 dark:text-[#6d85a6]">
            Log10 scale reveals arid rural variation alongside dense urban cores
          </p>
        </>
      ) : colorResult ? (
        <>
          {(() => {
            const maxCnt = Math.max(1, ...colorResult.binCounts);
            const b = colorResult.breaks;
            const shortRanges = [
              `≤${fmtCompact(b[0])}`,
              `${fmtCompact(b[0])}+`,
              `${fmtCompact(b[1])}+`,
              `${fmtCompact(b[2])}+`,
              `${fmtCompact(b[3])}+`,
              `>${fmtCompact(b[4])}`,
            ];
            const fullRanges = [
              `≤ ${fmt(b[0], 0)}`,
              `${fmt(b[0], 0)} to ${fmt(b[1], 0)}`,
              `${fmt(b[1], 0)} to ${fmt(b[2], 0)}`,
              `${fmt(b[2], 0)} to ${fmt(b[3], 0)}`,
              `${fmt(b[3], 0)} to ${fmt(b[4], 0)}`,
              `> ${fmt(b[4], 0)}`,
            ];
            return (
              <>
                <div className="grid h-11 grid-cols-6 items-end gap-1">
                  {colors.map((c, i) => {
                    const pct = Math.max(8, Math.round((colorResult.binCounts[i] / maxCnt) * 100));
                    const dimmed = hoveredBin !== -1 && hoveredBin !== i;
                    return (
                      <button
                        key={i}
                        type="button"
                        onMouseEnter={() => {
                          onHoverBin(i);
                          setHoverNote(`${fullRanges[i]} ${mInfo.unit}: ${fmt(colorResult.binCounts[i])} wards`);
                        }}
                        onMouseLeave={() => {
                          onHoverBin(-1);
                          setHoverNote(null);
                        }}
                        title={`${fullRanges[i]} (${colorResult.binCounts[i]} wards)`}
                        className="flex h-full cursor-pointer flex-col justify-end gap-[3px] rounded"
                      >
                        <span
                          style={{ height: `${pct}%`, background: c }}
                          className={`block w-full min-h-[4px] rounded-[3px_3px_1px_1px] transition-all duration-150 ${
                            hoveredBin === i ? "-translate-y-0.5 shadow-[0_0_12px_rgba(34,211,238,0.45)]" : ""
                          } ${dimmed ? "opacity-25" : "opacity-100"}`}
                        />
                        <span className="block h-[7px] w-full rounded-[2px]" style={{ background: c }} />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 grid grid-cols-6 gap-1 text-center font-mono text-[9px] tabular-nums text-slate-500 dark:text-[#6d85a6]">
                  {shortRanges.map((lbl, idx) => (
                    <span key={idx}>{lbl}</span>
                  ))}
                </div>
                <p className="mt-1.5 min-h-[13px] text-[10px] text-slate-500 dark:text-[#6d85a6]">
                  {hoverNote ?? "Hover a bar to spotlight wards in that range"}
                </p>
              </>
            );
          })()}
        </>
      ) : null}
    </div>
  );
}
