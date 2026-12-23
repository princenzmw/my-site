import { EXPORT_COLUMNS, METRICS, RAMPS } from "./constants";
import { csvCell, sampleRamp } from "./format";
import { getMetricValue } from "./geometry";
import type {
  AtlasDataset,
  ColorResult,
  MetricKey,
  RampKey,
  ScaleMode,
  SliceSummary,
  WardFeature,
} from "./types";

export function filterFeatures(
  features: readonly WardFeature[],
  county: string,
  constituency: string,
  flag: string,
): { filtered: WardFeature[]; filteredSet: Set<number> } {
  const filtered: WardFeature[] = [];
  const filteredSet = new Set<number>();
  for (let i = 0; i < features.length; i++) {
    const f = features[i];
    if (county !== "ALL" && f.countyLabel !== county) continue;
    if (constituency !== "ALL" && f.constituency !== constituency) continue;
    if (flag !== "ALL" && f.flag !== flag) continue;
    filtered.push(f);
    filteredSet.add(f.id);
  }
  return { filtered, filteredSet };
}

export function computeColors(
  allFeatures: readonly WardFeature[],
  filtered: readonly WardFeature[],
  filteredSet: ReadonlySet<number>,
  metric: MetricKey,
  scaleMode: ScaleMode,
  ramp: RampKey,
  isLight: boolean,
): ColorResult {
  const pool = filtered.length ? filtered : allFeatures;
  const vals = pool
    .map((f) => getMetricValue(f, metric))
    .filter((v): v is number => v !== null && Number.isFinite(v))
    .sort((a, b) => a - b);

  let breaks = [...METRICS[metric].breaks];
  if (scaleMode === "quantile" && vals.length >= 6) {
    breaks = [];
    for (let k = 1; k <= 5; k++) {
      breaks.push(vals[Math.min(vals.length - 1, Math.floor((k / 6) * vals.length))]);
    }
  }

  const posVals = vals.filter((v) => v > 0);
  const logMin = posVals.length ? Math.log10(posVals[0]) : 0;
  const logMax = Math.max(posVals.length ? Math.log10(posVals[posVals.length - 1]) : 1, logMin + 0.001);

  const rampColors = RAMPS[ramp].colors;
  const nullCol = isLight ? "#cbd5e1" : "#334155";
  const colors = new Array<string>(allFeatures.length);
  const bins = new Int8Array(allFeatures.length).fill(-1);
  const binCounts: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0];

  for (let i = 0; i < allFeatures.length; i++) {
    const f = allFeatures[i];
    const v = getMetricValue(f, metric);
    if (v === null || !Number.isFinite(v)) {
      colors[i] = nullCol;
      continue;
    }
    let bin = 5;
    for (let b = 0; b < breaks.length; b++) {
      if (v <= breaks[b]) {
        bin = b;
        break;
      }
    }
    bins[i] = bin;
    if (filteredSet.has(f.id)) binCounts[bin]++;

    if (scaleMode === "log") {
      const t = v <= 0 ? 0 : (Math.log10(v) - logMin) / (logMax - logMin);
      colors[i] = sampleRamp(ramp, t);
    } else {
      colors[i] = rampColors[bin];
    }
  }

  return { colors, bins, breaks, binCounts, logMin, logMax };
}

export function computeSliceSummary(
  filtered: readonly WardFeature[],
  nationalStats: AtlasDataset["nationalStats"] | null,
): SliceSummary {
  let pop = 0;
  let voters = 0;
  let area = 0;
  const counties = new Set<string>();
  for (let i = 0; i < filtered.length; i++) {
    const f = filtered[i];
    pop += f.pop ?? 0;
    voters += f.voters ?? 0;
    area += f.area ?? 0;
    counties.add(f.countyLabel);
  }
  const natPop = nationalStats?.pop ?? 0;
  return {
    wards: filtered.length,
    counties: counties.size,
    pop,
    voters,
    area,
    density: area > 0 ? pop / area : 0,
    ratio: pop > 0 ? (voters / pop) * 100 : 0,
    popSharePct: natPop > 0 ? (pop / natPop) * 100 : 0,
  };
}

export function buildCsv(features: readonly WardFeature[]): string {
  const lines = [EXPORT_COLUMNS.join(",")];
  for (let i = 0; i < features.length; i++) {
    const props = features[i].props;
    lines.push(EXPORT_COLUMNS.map((col) => csvCell(props[col])).join(","));
  }
  return lines.join("\n");
}

export function buildGeoJsonExport(features: readonly WardFeature[]): string {
  return JSON.stringify({
    type: "FeatureCollection",
    features: features.map((f) => f.raw),
  });
}

export function searchWards(
  features: readonly WardFeature[],
  query: string,
  limit = 12,
): WardFeature[] {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const matches: Array<{ f: WardFeature; score: number }> = [];
  for (let i = 0; i < features.length; i++) {
    const f = features[i];
    const idx = f.searchKey.indexOf(term);
    if (idx === -1) continue;
    const score = f.wardLabel.toLowerCase().startsWith(term)
      ? 0
      : f.countyLabel.toLowerCase().startsWith(term)
        ? 1
        : idx + 2;
    matches.push({ f, score });
  }
  matches.sort((a, b) => a.score - b.score || (b.f.pop ?? 0) - (a.f.pop ?? 0));
  return matches.slice(0, limit).map((m) => m.f);
}

export interface ParsedUrlState {
  metric?: MetricKey;
  scaleMode?: ScaleMode;
  ramp?: RampKey;
  county?: string;
  constituency?: string;
  flag?: string;
  ward?: string;
}

export function parseUrlState(search: string): ParsedUrlState {
  const sp = new URLSearchParams(search);
  const result: ParsedUrlState = {};

  const mk = sp.get("metric");
  if (mk) {
    const found = (Object.entries(METRICS) as Array<[MetricKey, (typeof METRICS)[MetricKey]]>).find(
      ([k, m]) => m.urlKey === mk || k === mk,
    );
    if (found) result.metric = found[0];
  }

  const sc = sp.get("scale");
  if (sc === "domain" || sc === "quantile" || sc === "log") {
    result.scaleMode = sc;
  }

  const rm = sp.get("ramp");
  if (rm === "orbital" || rm === "thermal" || rm === "lidar" || rm === "diverging") {
    result.ramp = rm;
  }

  const county = sp.get("county");
  if (county) result.county = county;

  const constituency = sp.get("constituency");
  if (constituency) result.constituency = constituency;

  const flag = sp.get("flag");
  if (flag) result.flag = flag;

  const ward = sp.get("ward");
  if (ward) result.ward = ward;

  return result;
}

export function buildUrlQuery(params: {
  metric: MetricKey;
  scaleMode: ScaleMode;
  ramp: RampKey;
  county: string;
  constituency: string;
  flag: string;
  wardCode: string | null;
}): string {
  const sp = new URLSearchParams();
  sp.set("metric", METRICS[params.metric].urlKey);
  if (params.scaleMode !== "domain") sp.set("scale", params.scaleMode);
  if (params.ramp !== METRICS[params.metric].defaultRamp) sp.set("ramp", params.ramp);
  if (params.county !== "ALL") sp.set("county", params.county);
  if (params.constituency !== "ALL") sp.set("constituency", params.constituency);
  if (params.flag !== "ALL") sp.set("flag", params.flag);
  if (params.wardCode) sp.set("ward", params.wardCode);
  return sp.toString();
}
