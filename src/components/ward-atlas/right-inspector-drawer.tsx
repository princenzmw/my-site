"use client";

import * as React from "react";
import Link from "next/link";
import { ScatterPlotCanvas } from "@/components/ward-atlas/scatter-plot-canvas";
import {
  FLAG_META,
  fmt,
  getMetricValue,
  METRICS,
  NOTABLE_OUTLIERS,
  type AtlasDataset,
  type ColorResult,
  type DrawerTab,
  type MetricKey,
  type RankMetricKey,
  type WardFeature,
} from "@/lib/ward-atlas";

interface RightInspectorDrawerProps {
  dataset: AtlasDataset | null;
  filtered: readonly WardFeature[];
  filteredSet: ReadonlySet<number>;
  colorResult: ColorResult | null;
  metric: MetricKey;
  activeTab: DrawerTab;
  selectedId: number;
  compareId: number;
  isLight: boolean;
  collapsed: boolean;
  onTabChange: (tab: DrawerTab) => void;
  onClearSelected: () => void;
  onSelectWard: (id: number, fly: boolean) => void;
  onToggleCompare: (id: number) => void;
  onClearCompare: () => void;
  onFilterCounty: (county: string) => void;
  onFindOutlier: (rawName: string) => void;
  onHoverWard: (id: number) => void;
  onScatterHover: (id: number) => void;
  onCopy: (text: string, label: string) => void;
  onExportCsv: () => void;
  onExportGeoJson: () => void;
  onExportPng: () => void;
}

const TABS: ReadonlyArray<readonly [DrawerTab, string]> = [
  ["inspect", "Inspect"],
  ["rankings", "Rankings"],
  ["analytics", "Analytics"],
  ["audit", "Method"],
];

export function RightInspectorDrawer({
  dataset,
  filtered,
  filteredSet,
  colorResult,
  metric,
  activeTab,
  selectedId,
  compareId,
  isLight,
  collapsed,
  onTabChange,
  onClearSelected,
  onSelectWard,
  onToggleCompare,
  onClearCompare,
  onFilterCounty,
  onFindOutlier,
  onHoverWard,
  onScatterHover,
  onCopy,
  onExportCsv,
  onExportGeoJson,
  onExportPng,
}: RightInspectorDrawerProps) {
  const [rankMetric, setRankMetric] = React.useState<RankMetricKey>("ACTIVE");
  const [rankDir, setRankDir] = React.useState<"desc" | "asc">("desc");
  const [scatterLog, setScatterLog] = React.useState(true);

  const selected = dataset && selectedId >= 0 ? dataset.features[selectedId] ?? null : null;
  const pinned = dataset && compareId >= 0 ? dataset.features[compareId] ?? null : null;

  const flaggedTotal =
    (dataset?.flagCounts.high_voter_ratio_gt100 ?? 0) +
    (dataset?.flagCounts.low_voter_ratio_lt15 ?? 0) +
    (dataset?.flagCounts.worldpop_zero_footprint_border ?? 0);

  return (
    <aside
      aria-label="Inspector and analytics"
      className={`fixed bottom-[62px] left-2 right-2 z-[42] flex max-h-[58dvh] flex-col overflow-hidden rounded-[14px] border border-slate-900/12 bg-white/88 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-sky-300/16 dark:bg-[#081122]/82 lg:bottom-[158px] lg:left-auto lg:right-3 lg:top-[78px] lg:z-[25] lg:max-h-none lg:w-[332px] ${
        collapsed
          ? "pointer-events-none translate-y-[115%] opacity-0 lg:translate-x-[calc(100%+20px)] lg:translate-y-0"
          : "translate-y-0 opacity-100 lg:translate-x-0"
      }`}
    >
      <div
        role="tablist"
        className="grid shrink-0 grid-cols-4 border-b border-slate-900/10 bg-slate-50/80 dark:border-sky-300/14 dark:bg-[#0e1c36]/55"
      >
        {TABS.map(([id, label]) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(id)}
              className={`relative h-10 text-[11.5px] font-semibold transition-colors ${
                active
                  ? "text-sky-700 dark:text-cyan-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-[#6d85a6] dark:hover:text-[#eaf2ff]"
              }`}
            >
              {label}
              {active && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-t bg-sky-600 dark:bg-cyan-400" />
              )}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="flex-1 overflow-y-auto p-3.5 [scrollbar-width:thin]">
        {activeTab === "inspect" && (
          <>
            {!selected || !dataset ? (
              <div className="px-1 py-2 text-[12.5px] leading-relaxed text-slate-600 dark:text-[#9db2cf]">
                <h2 className="mb-1.5 text-sm font-bold text-slate-900 dark:text-[#eaf2ff]">
                  Select any ward on the map
                </h2>
                <p>
                  Click a polygon, pick a ranked ward, hover a scatter dot, or search by ward name,
                  constituency, IEBC code, or DHIS2 UID.
                </p>
                <ul className="mt-3 space-y-1.5 text-[11.5px] text-slate-500 dark:text-[#6d85a6]">
                  <li>
                    <strong className="text-slate-700 dark:text-[#9db2cf]">Shift + Click</strong>{" "}
                    pins a second ward for side-by-side comparison.
                  </li>
                  <li>
                    <strong className="text-slate-700 dark:text-[#9db2cf]">Anomaly beacons</strong>{" "}
                    mark {fmt(flaggedTotal || 44)} wards with extreme ratios or zero WorldPop footprint.
                  </li>
                  <li>
                    <strong className="text-slate-700 dark:text-[#9db2cf]">Quantile scale</strong>{" "}
                    recomputes breaks inside the selected county for sharp local contrast.
                  </li>
                </ul>
                <div className="mt-3.5 text-[11px] font-semibold text-slate-700 dark:text-[#9db2cf]">
                  Explore notable outliers
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {NOTABLE_OUTLIERS.map((o) => (
                    <button
                      key={o.rawName}
                      type="button"
                      onClick={() => onFindOutlier(o.rawName)}
                      className="inline-flex h-[26px] items-center rounded-full border border-slate-900/12 bg-slate-100/80 px-2.5 text-[11px] font-medium text-slate-700 transition-colors hover:border-sky-600 hover:text-sky-700 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#9db2cf] dark:hover:border-cyan-400 dark:hover:text-[#eaf2ff]"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-sky-700 dark:text-cyan-400">
                  <span>{selected.countyLabel} County</span>
                  <button type="button" onClick={onClearSelected} className="hover:underline">
                    Clear
                  </button>
                </div>
                <h2 className="mt-1 text-xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-[#eaf2ff]">
                  {selected.wardLabel}
                </h2>
                <div className="text-xs text-slate-500 dark:text-[#9db2cf]">
                  {selected.constituency} Constituency
                </div>

                {(() => {
                  const fm = FLAG_META[selected.flag] ?? {
                    label: selected.flag,
                    color: "#fbbf24",
                    note: "",
                  };
                  return (
                    <>
                      <div
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          background: `${fm.color}26`,
                          color: fm.color,
                        }}
                      >
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: fm.color }} />
                        Flag: {fm.label}
                      </div>
                      {fm.note && (
                        <p className="mt-2 rounded-lg border border-slate-900/10 bg-slate-100/80 px-2.5 py-2 text-[11.5px] leading-relaxed text-slate-600 dark:border-sky-300/14 dark:bg-[#0e1c36]/55 dark:text-[#9db2cf]">
                          {fm.note}
                        </p>
                      )}
                    </>
                  );
                })()}

                <div className="mt-3 space-y-2.5">
                  {(
                    [
                      ["KNBS_2019_Calibrated_Pop_Int", "2019 Calibrated Pop", selected.pop, 0, ""],
                      ["Density_Per_km2", "Density", selected.density, 1, " / km²"],
                      ["IEBC_Registered_Voters_2022", "2022 IEBC Voters", selected.voters, 0, ""],
                      ["Voters_Per_100_Residents", "Voters / 100 Residents", selected.ratio, 2, ""],
                    ] as const
                  ).map(([key, label, val, dec, suffix]) => {
                    const natInfo = dataset.ranks.nat[key];
                    const ctyInfo = dataset.ranks.cty[key];
                    const nr = natInfo.map[selected.id];
                    const cr = ctyInfo.map[selected.id];
                    const pct =
                      nr > 0 ? Math.max(3, Math.round(((natInfo.total - nr + 1) / natInfo.total) * 100)) : 0;
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-slate-500 dark:text-[#9db2cf]">{label}</span>
                          <span className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-[#eaf2ff]">
                            {val === null ? "N/A" : `${fmt(val, dec)}${suffix}`}
                          </span>
                        </div>
                        <div className="h-[5px] overflow-hidden rounded-full bg-slate-400/20">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-[width] duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-[10.5px] tabular-nums text-slate-500 dark:text-[#6d85a6]">
                          {nr > 0
                            ? `#${fmt(nr)} of ${fmt(natInfo.total)} nationally | #${cr} of ${ctyInfo.totals[selected.countyLabel]} in ${selected.countyLabel}`
                            : "Not ranked (missing denominator)"}
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex items-baseline justify-between pt-0.5 text-xs">
                    <span className="text-slate-500 dark:text-[#9db2cf]">Area (EPSG:6933)</span>
                    <span className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-[#eaf2ff]">
                      {selected.area === null ? "N/A" : `${fmt(selected.area, 2)} km²`}
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => selected.code && onCopy(selected.code, `IEBC code ${selected.code}`)}
                    className="rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 py-2 text-left transition-colors hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/55 dark:hover:border-cyan-400"
                  >
                    <div className="text-[10px] text-slate-500 dark:text-[#6d85a6]">IEBC ward code</div>
                    <div className="break-all font-mono text-[11.5px] text-slate-900 dark:text-[#eaf2ff]">
                      {selected.code ?? "Missing"}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => selected.uid && onCopy(selected.uid, `DHIS2 UID ${selected.uid}`)}
                    className="rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 py-2 text-left transition-colors hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/55 dark:hover:border-cyan-400"
                  >
                    <div className="text-[10px] text-slate-500 dark:text-[#6d85a6]">DHIS2 UID</div>
                    <div className="break-all font-mono text-[11.5px] text-slate-900 dark:text-[#eaf2ff]">
                      {selected.uid ?? "Missing in source"}
                    </div>
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectWard(selected.id, true)}
                    className="h-[30px] rounded-lg border border-sky-600/50 bg-sky-500/15 px-2.5 text-[11.5px] font-semibold text-sky-700 hover:bg-sky-500/25 dark:border-cyan-400/45 dark:bg-cyan-400/15 dark:text-cyan-400"
                  >
                    Zoom here
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(selected.id)}
                    className="h-[30px] rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 text-[11.5px] font-semibold text-slate-800 hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:hover:border-cyan-400"
                  >
                    {compareId === selected.id ? "Unpin compare" : "Pin to compare"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onFilterCounty(selected.countyLabel)}
                    className="h-[30px] rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 text-[11.5px] font-semibold text-slate-800 hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:hover:border-cyan-400"
                  >
                    Filter {selected.countyLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(window.location.href, "deep link")}
                    className="h-[30px] rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 text-[11.5px] font-semibold text-slate-800 hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:hover:border-cyan-400"
                  >
                    Copy link
                  </button>
                </div>

                {pinned && pinned.id !== selected.id && (
                  <div className="mt-3.5 border-t border-slate-900/10 pt-3 dark:border-sky-300/14">
                    <div className="mb-2 flex items-center justify-between text-[11.5px] font-bold text-slate-900 dark:text-[#eaf2ff]">
                      <span>Side-by-side comparison</span>
                      <button
                        type="button"
                        onClick={onClearCompare}
                        className="text-[10.5px] font-medium text-sky-700 hover:underline dark:text-cyan-400"
                      >
                        Clear pin
                      </button>
                    </div>
                    <table className="w-full border-collapse text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-900/10 text-slate-500 dark:border-sky-300/14 dark:text-[#6d85a6]">
                          <th className="py-1 text-left font-semibold">Metric</th>
                          <th className="py-1 text-right font-semibold">{selected.wardLabel.slice(0, 12)}</th>
                          <th className="py-1 text-right font-semibold text-amber-600 dark:text-amber-400">
                            {pinned.wardLabel.slice(0, 12)}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="tabular-nums text-slate-600 dark:text-[#9db2cf]">
                        {(
                          [
                            ["2019 Pop", fmt(selected.pop), fmt(pinned.pop)],
                            ["Density / km²", fmt(selected.density, 1), fmt(pinned.density, 1)],
                            ["2022 Voters", fmt(selected.voters), fmt(pinned.voters)],
                            ["Voters / 100", fmt(selected.ratio, 2), fmt(pinned.ratio, 2)],
                            ["Area km²", fmt(selected.area, 2), fmt(pinned.area, 2)],
                          ] as const
                        ).map(([lbl, a, b]) => (
                          <tr key={lbl} className="border-b border-slate-400/15">
                            <td className="py-1 font-medium text-slate-900 dark:text-[#eaf2ff]">{lbl}</td>
                            <td className="py-1 text-right">{a}</td>
                            <td className="py-1 text-right">{b}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === "rankings" && (() => {
          const effKey: MetricKey | "Area_km2_EPSG6933" =
            rankMetric === "ACTIVE" ? metric : rankMetric;
          const getVal = (f: WardFeature) =>
            effKey === "Area_km2_EPSG6933" ? f.area : getMetricValue(f, effKey);
          const dec =
            effKey === "Voters_Per_100_Residents"
              ? 2
              : effKey === "Density_Per_km2" || effKey === "Area_km2_EPSG6933"
                ? 1
                : 0;
          const sorted = filtered
            .filter((f) => getVal(f) !== null)
            .sort((a, b) =>
              rankDir === "desc"
                ? (getVal(b) ?? 0) - (getVal(a) ?? 0)
                : (getVal(a) ?? 0) - (getVal(b) ?? 0),
            )
            .slice(0, 30);
          const maxV = Math.max(1e-9, ...sorted.map((f) => getVal(f) ?? 0));

          return (
            <div>
              <div className="mb-2.5 flex items-center gap-1.5">
                <select
                  value={rankMetric}
                  onChange={(e) => setRankMetric(e.target.value as RankMetricKey)}
                  className="h-[30px] flex-1 rounded-lg border border-slate-900/12 bg-slate-100/80 px-2 text-[11.5px] text-slate-900 dark:border-sky-300/16 dark:bg-[#0e1c36]/65 dark:text-[#eaf2ff]"
                >
                  <option value="ACTIVE">Sort: Active ({METRICS[metric].short})</option>
                  <option value="KNBS_2019_Calibrated_Pop_Int">Sort: 2019 Population</option>
                  <option value="Density_Per_km2">Sort: Density / km²</option>
                  <option value="IEBC_Registered_Voters_2022">Sort: 2022 Voters</option>
                  <option value="Voters_Per_100_Residents">Sort: Voters / 100</option>
                  <option value="Area_km2_EPSG6933">Sort: Area km²</option>
                </select>
                <button
                  type="button"
                  onClick={() => setRankDir((d) => (d === "desc" ? "asc" : "desc"))}
                  className="h-[30px] rounded-lg border border-slate-900/12 bg-slate-100/80 px-2.5 text-[11.5px] font-semibold text-slate-800 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff]"
                >
                  {rankDir === "desc" ? "Highest" : "Lowest"}
                </button>
              </div>
              {sorted.length === 0 ? (
                <div className="py-4 text-xs text-slate-500 dark:text-[#6d85a6]">
                  No wards match the active filters.
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {sorted.map((f, idx) => {
                    const val = getVal(f) ?? 0;
                    const barColor = colorResult?.colors[f.id] ?? "#22d3ee";
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onMouseEnter={() => onHoverWard(f.id)}
                        onMouseLeave={() => onHoverWard(-1)}
                        onClick={() => onSelectWard(f.id, true)}
                        className={`grid w-full grid-cols-[22px_1fr_auto] items-center gap-x-2 rounded-lg px-2 py-1.5 text-left transition-colors ${
                          selectedId === f.id
                            ? "bg-sky-500/12 ring-1 ring-sky-500/35 dark:bg-cyan-400/15 dark:ring-cyan-400/35"
                            : "hover:bg-sky-500/10 dark:hover:bg-cyan-400/10"
                        }`}
                      >
                        <span className="font-mono text-[10.5px] text-slate-400 dark:text-[#6d85a6]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-900 dark:text-[#eaf2ff]">
                            {f.wardLabel}
                          </div>
                          <div className="truncate text-[10.5px] text-slate-500 dark:text-[#6d85a6]">
                            {f.countyLabel} | {f.constituency}
                          </div>
                        </div>
                        <span className="font-mono text-[11.5px] tabular-nums text-sky-700 dark:text-cyan-400">
                          {fmt(val, dec)}
                        </span>
                        <div className="col-start-2 col-end-4 mt-1 h-[3px] overflow-hidden rounded-full bg-slate-400/15">
                          <span
                            className="block h-full rounded-full"
                            style={{ width: `${Math.max(3, Math.round((val / maxV) * 100))}%`, background: barColor }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {activeTab === "analytics" && dataset && (() => {
          const cMap = new Map<string, { label: string; pop: number; voters: number; area: number }>();
          for (const f of filtered) {
            let entry = cMap.get(f.countyLabel);
            if (!entry) {
              entry = { label: f.countyLabel, pop: 0, voters: 0, area: 0 };
              cMap.set(f.countyLabel, entry);
            }
            entry.pop += f.pop ?? 0;
            entry.voters += f.voters ?? 0;
            entry.area += f.area ?? 0;
          }
          const getCV = (c: { pop: number; voters: number; area: number }) => {
            if (metric === "Density_Per_km2") return c.area > 0 ? c.pop / c.area : 0;
            if (metric === "IEBC_Registered_Voters_2022") return c.voters;
            if (metric === "Voters_Per_100_Residents") return c.pop > 0 ? (c.voters / c.pop) * 100 : 0;
            return c.pop;
          };
          const topC = Array.from(cMap.values()).sort((a, b) => getCV(b) - getCV(a)).slice(0, 8);
          const maxCV = Math.max(1, ...topC.map(getCV));

          return (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11.5px] font-semibold text-slate-600 dark:text-[#9db2cf]">
                <span>Population vs 2022 IEBC voters</span>
                <button
                  type="button"
                  onClick={() => setScatterLog((v) => !v)}
                  className="text-[10.5px] font-medium text-sky-700 hover:underline dark:text-cyan-400"
                >
                  {scatterLog ? "Switch to linear" : "Switch to log10"}
                </button>
              </div>
              <ScatterPlotCanvas
                allFeatures={dataset.features}
                filteredSet={filteredSet}
                selectedId={selectedId}
                scatterLog={scatterLog}
                isLight={isLight}
                onHoverId={onScatterHover}
                onSelectWard={(id) => onSelectWard(id, true)}
              />
              <p className="mb-3.5 mt-1.5 text-[10.5px] leading-relaxed text-slate-500 dark:text-[#6d85a6]">
                Hover any point to highlight on the map; click to zoom in. Dashed rose line marks 100
                voters per 100 residents (commuter hubs above it); cyan line marks Kenya&apos;s ~46.5
                national baseline.
              </p>

              {topC.length > 0 && (
                <div>
                  <div className="mb-1.5 text-[11.5px] font-semibold text-slate-600 dark:text-[#9db2cf]">
                    Top counties ({METRICS[metric].short})
                  </div>
                  <div className="space-y-1.5">
                    {topC.map((c) => {
                      const val = getCV(c);
                      return (
                        <button
                          key={c.label}
                          type="button"
                          onClick={() => onFilterCounty(c.label)}
                          className="w-full rounded-md px-1 py-1 text-left transition-colors hover:bg-sky-500/10 dark:hover:bg-cyan-400/10"
                        >
                          <div className="mb-1 flex justify-between text-[11.5px]">
                            <span className="font-semibold text-slate-900 dark:text-[#eaf2ff]">
                              {c.label}
                            </span>
                            <span className="font-mono tabular-nums text-slate-600 dark:text-[#9db2cf]">
                              {fmt(
                                val,
                                metric === "Density_Per_km2" || metric === "Voters_Per_100_Residents"
                                  ? 1
                                  : 0,
                              )}
                            </span>
                          </div>
                          <div className="h-[5px] overflow-hidden rounded-full bg-slate-400/20">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                              style={{ width: `${Math.max(4, Math.round((val / maxCV) * 100))}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {activeTab === "audit" && dataset && (
          <div className="space-y-3.5 text-xs leading-relaxed text-slate-600 dark:text-[#9db2cf]">
            <div>
              <h4 className="mb-1.5 font-bold text-slate-900 dark:text-[#eaf2ff]">Dataset audit</h4>
              <dl className="grid grid-cols-[1fr_auto] gap-x-2.5 gap-y-1 text-[11.5px]">
                <dt className="text-slate-500 dark:text-[#6d85a6]">Total wards</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.nationalStats.wards)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">Counties</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.nationalStats.counties)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">Constituencies</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.nationalStats.constituencies)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">2019 KNBS total pop</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.nationalStats.pop)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">2022 IEBC voters</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.nationalStats.voters)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">EPSG:6933 land area</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.nationalStats.area, 2)} km²</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">Max county raking error</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">0 residents</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">Verified ok wards</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.flagCounts.ok ?? 0)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">High voter ratio (&gt;100)</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.flagCounts.high_voter_ratio_gt100 ?? 0)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">Low voter ratio (&lt;15)</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.flagCounts.low_voter_ratio_lt15 ?? 0)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">Zero-pop border</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.flagCounts.worldpop_zero_footprint_border ?? 0)}</dd>
                <dt className="text-slate-500 dark:text-[#6d85a6]">Missing DHIS2 UIDs</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-[#eaf2ff]">{fmt(dataset.missingUids.length)}</dd>
              </dl>
            </div>

            {dataset.missingUids.length > 0 && (
              <div className="rounded-lg border border-slate-900/10 bg-slate-100/80 px-2.5 py-2 text-[11.5px] dark:border-sky-300/14 dark:bg-[#0e1c36]/55">
                <strong className="text-slate-900 dark:text-[#eaf2ff]">Wards without DHIS2 UID: </strong>
                {dataset.missingUids
                  .map((u) => `${u.ward} (${u.county}, code ${u.code ?? "N/A"})`)
                  .join("; ")}
              </div>
            )}

            <div>
              <h4 className="mb-1.5 font-bold text-slate-900 dark:text-[#eaf2ff]">Export current slice</h4>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onExportCsv}
                  className="h-[30px] rounded-lg border border-sky-600/50 bg-sky-500/15 text-[11.5px] font-semibold text-sky-700 hover:bg-sky-500/25 dark:border-cyan-400/45 dark:bg-cyan-400/15 dark:text-cyan-400"
                >
                  Download CSV
                </button>
                <button
                  type="button"
                  onClick={onExportGeoJson}
                  className="h-[30px] rounded-lg border border-slate-900/12 bg-slate-100/80 text-[11.5px] font-semibold text-slate-800 hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:hover:border-cyan-400"
                >
                  Download GeoJSON
                </button>
                <button
                  type="button"
                  onClick={onExportPng}
                  className="h-[30px] rounded-lg border border-slate-900/12 bg-slate-100/80 text-[11.5px] font-semibold text-slate-800 hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:hover:border-cyan-400"
                >
                  Save Map PNG
                </button>
                <button
                  type="button"
                  onClick={() => onCopy(window.location.href, "share link")}
                  className="h-[30px] rounded-lg border border-slate-900/12 bg-slate-100/80 text-[11.5px] font-semibold text-slate-800 hover:border-sky-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:hover:border-cyan-400"
                >
                  Copy Share Link
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-[#eaf2ff]">Methodology</h4>
              <p>
                100m building-constrained WorldPop population counts are extracted per repaired ward
                polygon and raked within each of Kenya&apos;s 47 counties via Largest Remainder integer
                allocation to match 2019 KNBS Census totals exactly. Areas use equal-area EPSG:6933
                to avoid UTM zone 36/37 distortion.
              </p>
              <p>
                Boundaries are simplified for fast browser rendering (minor urban edge overlaps
                appear only above 50x zoom). Sources: KNBS 2019 Census, IEBC 2022 registered voters
                per CAW, WorldPop 2020 constrained, and HDX/American Red Cross ward boundaries.
                Published under CC BY 4.0 by{" "}
                <Link href="/" className="text-sky-700 hover:underline dark:text-cyan-400">
                  Prince Nzamuwe
                </Link>{" "}
                (ORCID{" "}
                <a
                  href="https://orcid.org/0009-0003-0946-0097"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-700 hover:underline dark:text-cyan-400"
                >
                  0009-0003-0946-0097
                </a>
                ).
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
