"use client";

import Link from "next/link";
import {
  FLAG_META,
  FLAG_ORDER,
  fmt,
  fmtCompact,
  RAMP_ORDER,
  RAMPS,
  type AtlasDataset,
  type LayerToggles,
  type RampKey,
  type ScaleMode,
  type SliceSummary,
} from "@/lib/ward-atlas";

interface LeftFiltersRailProps {
  dataset: AtlasDataset | null;
  summary: SliceSummary;
  county: string;
  constituency: string;
  constituencyOptions: readonly string[];
  flag: string;
  scaleMode: ScaleMode;
  ramp: RampKey;
  layers: LayerToggles;
  collapsed: boolean;
  onCountyChange: (value: string) => void;
  onConstituencyChange: (value: string) => void;
  onFlagChange: (value: string) => void;
  onScaleChange: (value: ScaleMode) => void;
  onRampChange: (value: RampKey) => void;
  onToggleLayer: (key: keyof LayerToggles) => void;
  onResetAll: () => void;
}

const LAYER_LABELS: ReadonlyArray<readonly [keyof LayerToggles, string]> = [
  ["anomalies", "Anomaly beacons"],
  ["labels", "County & ward labels"],
  ["grid", "Lat / lon graticule"],
  ["borders", "Ward hairline borders"],
  ["glow", "National orbital rim"],
];

export function LeftFiltersRail({
  dataset,
  summary,
  county,
  constituency,
  constituencyOptions,
  flag,
  scaleMode,
  ramp,
  layers,
  collapsed,
  onCountyChange,
  onConstituencyChange,
  onFlagChange,
  onScaleChange,
  onRampChange,
  onToggleLayer,
  onResetAll,
}: LeftFiltersRailProps) {
  return (
    <aside
      aria-label="Filters and map controls"
      className={`fixed bottom-[62px] left-2 right-2 top-[110px] z-[40] flex flex-col overflow-hidden rounded-[14px] border border-slate-900/12 bg-white/88 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-sky-300/16 dark:bg-[#081122]/82 lg:bottom-[64px] lg:left-3 lg:right-auto lg:top-[78px] lg:z-[25] lg:w-[286px] ${
        collapsed
          ? "pointer-events-none translate-y-[115%] opacity-0 lg:-translate-x-[calc(100%+20px)] lg:translate-y-0"
          : "translate-y-0 opacity-100 lg:translate-x-0"
      }`}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-slate-900/10 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-sky-300/14 dark:text-[#9db2cf]">
        <span>Active slice</span>
        <button
          type="button"
          onClick={onResetAll}
          className="text-[10.5px] font-medium text-sky-700 hover:underline dark:text-cyan-400"
        >
          Reset filters
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-3 [scrollbar-width:thin]">
        <div
          aria-live="polite"
          className="grid shrink-0 grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-slate-900/10 bg-slate-900/10 dark:border-sky-300/14 dark:bg-sky-300/14"
        >
          <div className="bg-slate-50/90 px-2.5 py-2 dark:bg-[#0e1c36]/65">
            <div className="text-[10px] text-slate-500 dark:text-[#6d85a6]">Wards shown</div>
            <div className="text-[15px] font-bold leading-tight tracking-tight tabular-nums text-sky-700 dark:text-cyan-400">
              {fmt(summary.wards)}
            </div>
            <div className="mt-0.5 text-[9.5px] tabular-nums text-slate-500 dark:text-[#6d85a6]">
              {summary.counties} {summary.counties === 1 ? "county" : "counties"}
            </div>
          </div>
          <div className="bg-slate-50/90 px-2.5 py-2 dark:bg-[#0e1c36]/65">
            <div className="text-[10px] text-slate-500 dark:text-[#6d85a6]">2019 KNBS pop</div>
            <div className="text-[15px] font-bold leading-tight tracking-tight tabular-nums text-slate-900 dark:text-[#eaf2ff]">
              {fmtCompact(summary.pop)}
            </div>
            <div className="mt-0.5 text-[9.5px] tabular-nums text-slate-500 dark:text-[#6d85a6]">
              {fmt(summary.density, 1)} / km²
            </div>
          </div>
          <div className="bg-slate-50/90 px-2.5 py-2 dark:bg-[#0e1c36]/65">
            <div className="text-[10px] text-slate-500 dark:text-[#6d85a6]">2022 IEBC voters</div>
            <div className="text-[15px] font-bold leading-tight tracking-tight tabular-nums text-slate-900 dark:text-[#eaf2ff]">
              {fmtCompact(summary.voters)}
            </div>
            <div className="mt-0.5 text-[9.5px] tabular-nums text-slate-500 dark:text-[#6d85a6]">
              {fmt(summary.ratio, 1)} / 100 res
            </div>
          </div>
          <div className="bg-slate-50/90 px-2.5 py-2 dark:bg-[#0e1c36]/65">
            <div className="text-[10px] text-slate-500 dark:text-[#6d85a6]">Area (EPSG:6933)</div>
            <div className="text-[15px] font-bold leading-tight tracking-tight tabular-nums text-slate-900 dark:text-[#eaf2ff]">
              {fmt(summary.area, summary.area >= 1000 ? 0 : 1)}
            </div>
            <div className="mt-0.5 text-[9.5px] tabular-nums text-slate-500 dark:text-[#6d85a6]">
              km² ({fmt(summary.popSharePct, 1)}% pop)
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <label
            htmlFor="atlas-county-select"
            className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-[#9db2cf]"
          >
            <span>County</span>
            <span className="font-mono text-[10px] font-normal text-slate-400 dark:text-[#6d85a6]">
              {dataset ? `${dataset.counties.length} total` : "47 total"}
            </span>
          </label>
          <select
            id="atlas-county-select"
            value={county}
            onChange={(e) => onCountyChange(e.target.value)}
            className="h-[34px] w-full rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 text-[12.5px] text-slate-900 dark:border-sky-300/16 dark:bg-[#0e1c36]/65 dark:text-[#eaf2ff]"
          >
            <option value="ALL">
              All {dataset?.counties.length ?? 47} counties ({fmt(dataset?.features.length ?? 1450)} wards)
            </option>
            {dataset?.counties.map((c) => (
              <option key={c.label} value={c.label} className="bg-white text-slate-900 dark:bg-[#0a1428] dark:text-[#eaf2ff]">
                {c.label} ({c.wards})
              </option>
            ))}
          </select>
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <label
            htmlFor="atlas-const-select"
            className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-[#9db2cf]"
          >
            <span>Constituency</span>
            <span className="font-mono text-[10px] font-normal text-slate-400 dark:text-[#6d85a6]">
              {constituencyOptions.length} shown
            </span>
          </label>
          <select
            id="atlas-const-select"
            value={constituency}
            onChange={(e) => onConstituencyChange(e.target.value)}
            className="h-[34px] w-full rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 text-[12.5px] text-slate-900 dark:border-sky-300/16 dark:bg-[#0e1c36]/65 dark:text-[#eaf2ff]"
          >
            <option value="ALL">All constituencies ({constituencyOptions.length})</option>
            {constituencyOptions.map((cs) => (
              <option key={cs} value={cs} className="bg-white text-slate-900 dark:bg-[#0a1428] dark:text-[#eaf2ff]">
                {cs}
              </option>
            ))}
          </select>
        </div>

        <div className="flex shrink-0 flex-col gap-1.5">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-[#9db2cf]">Quality flags</div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by quality flag">
            {FLAG_ORDER.map((key) => {
              const cnt =
                key === "ALL" ? (dataset?.features.length ?? 0) : (dataset?.flagCounts[key] ?? 0);
              if (dataset && key !== "ALL" && cnt === 0) return null;
              const meta = FLAG_META[key];
              const active = flag === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFlagChange(active && key !== "ALL" ? "ALL" : key)}
                  className={`inline-flex h-[26px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-sky-600 bg-sky-500/12 text-slate-900 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-[#eaf2ff]"
                      : "border-slate-900/12 bg-slate-100/75 text-slate-600 hover:border-slate-900/25 dark:border-sky-300/16 dark:bg-[#0e1c36]/55 dark:text-[#9db2cf] dark:hover:border-sky-300/35"
                  }`}
                >
                  {key !== "ALL" && (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: meta.color }}
                    />
                  )}
                  <span>{meta.label}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      active ? "text-sky-700 dark:text-cyan-400" : "text-slate-400 dark:text-[#6d85a6]"
                    }`}
                  >
                    {fmt(cnt)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-[#9db2cf]">
            Classification scale
          </div>
          <div
            role="group"
            aria-label="Classification scale"
            className="grid grid-cols-3 gap-0.5 rounded-[9px] border border-slate-900/12 bg-slate-100/80 p-0.5 dark:border-sky-300/16 dark:bg-[#0e1c36]/55"
          >
            {(["domain", "quantile", "log"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={scaleMode === mode}
                onClick={() => onScaleChange(mode)}
                className={`h-[26px] rounded-[6px] text-[11px] font-semibold capitalize transition-colors ${
                  scaleMode === mode
                    ? "bg-sky-500/15 text-sky-700 dark:bg-cyan-400/15 dark:text-cyan-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-[#9db2cf] dark:hover:text-white"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-[#9db2cf]">Color ramp</div>
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Color ramp">
            {RAMP_ORDER.map((rk) => {
              const meta = RAMPS[rk];
              const active = ramp === rk;
              return (
                <button
                  key={rk}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onRampChange(rk)}
                  className={`flex h-[30px] items-center gap-2 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-sky-600 bg-sky-500/12 text-slate-900 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-[#eaf2ff]"
                      : "border-slate-900/12 bg-slate-100/75 text-slate-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/55 dark:text-[#9db2cf]"
                  }`}
                >
                  <span
                    className="h-2 w-6 shrink-0 rounded-[3px]"
                    style={{ background: `linear-gradient(90deg, ${meta.colors.join(",")})` }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-[#9db2cf]">Map layers</div>
          <div className="flex flex-col gap-1">
            {LAYER_LABELS.map(([key, label]) => {
              const on = layers[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => onToggleLayer(key)}
                  className="flex items-center justify-between text-xs text-slate-600 transition-colors hover:text-slate-900 dark:text-[#9db2cf] dark:hover:text-[#eaf2ff]"
                >
                  <span>{label}</span>
                  <span
                    aria-hidden
                    className={`relative h-[18px] w-8 shrink-0 rounded-full border transition-colors ${
                      on
                        ? "border-sky-600 bg-sky-500/20 dark:border-cyan-400 dark:bg-cyan-400/20"
                        : "border-slate-400/30 bg-slate-400/20 dark:border-sky-300/20 dark:bg-slate-400/20"
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-3 w-3 rounded-full transition-transform ${
                        on
                          ? "translate-x-3.5 bg-sky-600 dark:bg-cyan-400"
                          : "translate-x-0 bg-slate-400 dark:bg-[#9db2cf]"
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-900/10 pt-2 text-[10.5px] leading-snug text-slate-500 dark:border-sky-300/14 dark:text-[#6d85a6]">
          Built by{" "}
          <Link href="/" className="text-sky-700 hover:underline dark:text-cyan-400">
            Prince Nzamuwe
          </Link>{" "}
          (CC BY 4.0). Zero county raking error.
        </div>
      </div>
    </aside>
  );
}
