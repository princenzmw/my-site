import { METRIC_ORDER, WORLD_SCALE } from "./constants";
import { normalizeCounty, normalizeWard, titleCase } from "./format";
import type {
  AtlasDataset,
  BBox,
  CameraState,
  CountyMetricRanks,
  CountySummary,
  MetricKey,
  MetricRanks,
  MissingUidEntry,
  Point2D,
  RawWardFeatureCollection,
  ViewportInsets,
  WardFeature,
} from "./types";

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function mercX(lon: number): number {
  return lon * WORLD_SCALE;
}

export function mercY(lat: number): number {
  const clamped = Math.max(-85, Math.min(85, lat));
  return Math.log(Math.tan(Math.PI / 4 + (clamped * DEG2RAD) / 2)) * RAD2DEG * WORLD_SCALE;
}

export function invMercX(wx: number): number {
  return wx / WORLD_SCALE;
}

export function invMercY(wy: number): number {
  return (2 * Math.atan(Math.exp((wy / WORLD_SCALE) * DEG2RAD)) - Math.PI / 2) * RAD2DEG;
}

export function ringArea(ring: readonly Point2D[]): number {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return area / 2;
}

export function ringCentroid(ring: readonly Point2D[]): Point2D {
  let area2 = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const cross = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    area2 += cross;
    cx += (ring[j][0] + ring[i][0]) * cross;
    cy += (ring[j][1] + ring[i][1]) * cross;
  }
  if (Math.abs(area2) < 1e-9) {
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < ring.length; i++) {
      sx += ring[i][0];
      sy += ring[i][1];
    }
    return [sx / ring.length, sy / ring.length];
  }
  return [cx / (3 * area2), cy / (3 * area2)];
}

export function pointInRing(x: number, y: number, ring: readonly Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-18) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export function hitTestFeature(feat: WardFeature, wx: number, wy: number): boolean {
  const [minX, minY, maxX, maxY] = feat.bbox;
  if (wx < minX || wx > maxX || wy < minY || wy > maxY) return false;
  for (let p = 0; p < feat.polys.length; p++) {
    const rings = feat.polys[p];
    let inPoly = false;
    for (let r = 0; r < rings.length; r++) {
      if (pointInRing(wx, wy, rings[r])) inPoly = !inPoly;
    }
    if (inPoly) return true;
  }
  return false;
}

export function getMetricValue(feat: WardFeature, metric: MetricKey): number | null {
  switch (metric) {
    case "KNBS_2019_Calibrated_Pop_Int":
      return feat.pop;
    case "Density_Per_km2":
      return feat.density;
    case "IEBC_Registered_Voters_2022":
      return feat.voters;
    case "Voters_Per_100_Residents":
      return feat.ratio;
  }
}

export function pickWardAt(
  allFeatures: readonly WardFeature[],
  filteredFeatures: readonly WardFeature[],
  cam: CameraState,
  viewW: number,
  viewH: number,
  sx: number,
  sy: number,
): number {
  const wx = (sx - viewW / 2) / cam.s + cam.x;
  const wy = -((sy - viewH / 2) / cam.s) + cam.y;
  let best = -1;
  let bestArea = Infinity;
  const pool = filteredFeatures.length ? filteredFeatures : allFeatures;

  for (let i = 0; i < pool.length; i++) {
    const f = pool[i];
    if (f.mercArea < bestArea && hitTestFeature(f, wx, wy)) {
      best = f.id;
      bestArea = f.mercArea;
    }
  }
  if (best === -1 && filteredFeatures.length < allFeatures.length) {
    for (let i = 0; i < allFeatures.length; i++) {
      const f = allFeatures[i];
      if (f.mercArea < bestArea && hitTestFeature(f, wx, wy)) {
        best = f.id;
        bestArea = f.mercArea;
      }
    }
  }
  return best;
}

export function computeBBox(features: readonly WardFeature[]): BBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < features.length; i++) {
    const b = features[i].bbox;
    if (b[0] < minX) minX = b[0];
    if (b[1] < minY) minY = b[1];
    if (b[2] > maxX) maxX = b[2];
    if (b[3] > maxY) maxY = b[3];
  }
  return [minX, minY, maxX, maxY];
}

export function computeFitCamera(
  bbox: BBox,
  viewW: number,
  viewH: number,
  insets: ViewportInsets,
  padFactor = 0.88,
): CameraState {
  const availW = Math.max(180, viewW - insets.left - insets.right);
  const availH = Math.max(180, viewH - insets.top - insets.bottom);
  const bw = Math.max(bbox[2] - bbox[0], 1);
  const bh = Math.max(bbox[3] - bbox[1], 1);
  const s = Math.min(availW / bw, availH / bh) * padFactor;
  const bx = (bbox[0] + bbox[2]) / 2;
  const by = (bbox[1] + bbox[3]) / 2;
  const cxOffset = (insets.left - insets.right) / 2;
  const cyOffset = (insets.top - insets.bottom) / 2;
  return {
    x: bx - cxOffset / s,
    y: by + cyOffset / s,
    s: Math.max(0.12, Math.min(60, s)),
  };
}

function toFiniteNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function buildDataset(geojson: RawWardFeatureCollection): AtlasDataset {
  if (!geojson || !Array.isArray(geojson.features) || geojson.features.length === 0) {
    throw new Error("GeoJSON must be a FeatureCollection with at least one polygon feature.");
  }

  const features: WardFeature[] = [];
  let wMinX = Infinity;
  let wMinY = Infinity;
  let wMaxX = -Infinity;
  let wMaxY = -Infinity;

  type MutableCounty = {
    label: string;
    wards: number;
    pop: number;
    voters: number;
    area: number;
    flags: number;
    cxSum: number;
    cySum: number;
    areaWeight: number;
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  };
  const countyMap = new Map<string, MutableCounty>();
  const constSet = new Set<string>();
  const flagCounts: Record<string, number> = {
    ok: 0,
    high_voter_ratio_gt100: 0,
    low_voter_ratio_lt15: 0,
    worldpop_zero_footprint_border: 0,
  };
  const missingUids: MissingUidEntry[] = [];
  let totPop = 0;
  let totVoters = 0;
  let totArea = 0;

  for (let i = 0; i < geojson.features.length; i++) {
    const rf = geojson.features[i];
    if (!rf || !rf.geometry || !rf.geometry.coordinates) continue;
    const g = rf.geometry;
    const rawPolys =
      g.type === "Polygon"
        ? [g.coordinates]
        : g.type === "MultiPolygon"
          ? g.coordinates
          : null;
    if (!rawPolys) continue;

    const polys: Point2D[][][] = [];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let totalMercArea = 0;
    let bestRing: Point2D[] | null = null;
    let bestRingAbs = -1;

    for (let pi = 0; pi < rawPolys.length; pi++) {
      const rawRings = rawPolys[pi];
      const projRings: Point2D[][] = [];
      for (let ri = 0; ri < rawRings.length; ri++) {
        const rawRing = rawRings[ri];
        if (!rawRing || rawRing.length < 3) continue;
        const ring: Point2D[] = new Array(rawRing.length);
        for (let k = 0; k < rawRing.length; k++) {
          const x = mercX(rawRing[k][0]);
          const y = mercY(rawRing[k][1]);
          ring[k] = [x, y];
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        projRings.push(ring);
        if (ri === 0) {
          const absArea = Math.abs(ringArea(ring));
          totalMercArea += absArea;
          if (absArea > bestRingAbs) {
            bestRingAbs = absArea;
            bestRing = ring;
          }
        }
      }
      if (projRings.length) polys.push(projRings);
    }

    if (!polys.length) continue;
    if (minX < wMinX) wMinX = minX;
    if (minY < wMinY) wMinY = minY;
    if (maxX > wMaxX) wMaxX = maxX;
    if (maxY > wMaxY) wMaxY = maxY;

    const p = rf.properties || {};
    const centroid = bestRing ? ringCentroid(bestRing) : [(minX + maxX) / 2, (minY + maxY) / 2] as const;
    const rawCounty = String(p.county || p.County_Shapefile || "Unknown").trim();
    const countyLabel = normalizeCounty(rawCounty);
    const wardRaw = String(p.IEBC_Ward_Name || p.ward || `Ward ${i + 1}`).trim();
    const wardLabel = normalizeWard(wardRaw);
    const constituency = titleCase(String(p.IEBC_Constituency || "Unknown").trim());
    const flag = String(p.Quality_Flag || "ok");
    const pop = toFiniteNumber(p.KNBS_2019_Calibrated_Pop_Int);
    const density = toFiniteNumber(p.Density_Per_km2);
    const voters = toFiniteNumber(p.IEBC_Registered_Voters_2022);
    const ratio = toFiniteNumber(p.Voters_Per_100_Residents);
    const area = toFiniteNumber(p.Area_km2_EPSG6933);
    const uid = p.uid ? String(p.uid) : null;
    const code = p.IEBC_Ward_Code !== null && p.IEBC_Ward_Code !== undefined ? String(p.IEBC_Ward_Code) : null;

    flagCounts[flag] = (flagCounts[flag] || 0) + 1;
    if (!uid) missingUids.push({ ward: wardLabel, county: countyLabel, code });
    totPop += pop ?? 0;
    totVoters += voters ?? 0;
    totArea += area ?? 0;
    constSet.add(constituency);

    const feat: WardFeature = {
      id: features.length,
      raw: rf,
      props: p,
      polys,
      bbox: [minX, minY, maxX, maxY],
      centroid,
      mercArea: Math.max(totalMercArea, 1e-6),
      rawCounty,
      countyLabel,
      wardRaw,
      wardLabel,
      constituency,
      uid,
      code,
      flag,
      pop,
      density,
      voters,
      ratio,
      area,
      searchKey: `${wardLabel} ${wardRaw} ${String(p.ward || "")} ${countyLabel} ${constituency} ${code || ""} ${uid || ""}`.toLowerCase(),
    };
    features.push(feat);

    let ce = countyMap.get(countyLabel);
    if (!ce) {
      ce = {
        label: countyLabel,
        wards: 0,
        pop: 0,
        voters: 0,
        area: 0,
        flags: 0,
        cxSum: 0,
        cySum: 0,
        areaWeight: 0,
        minX,
        minY,
        maxX,
        maxY,
      };
      countyMap.set(countyLabel, ce);
    }
    ce.wards++;
    ce.pop += pop ?? 0;
    ce.voters += voters ?? 0;
    ce.area += area ?? 0;
    if (flag !== "ok") ce.flags++;
    const weight = Math.max(totalMercArea, 0.01);
    ce.cxSum += centroid[0] * weight;
    ce.cySum += centroid[1] * weight;
    ce.areaWeight += weight;
    if (minX < ce.minX) ce.minX = minX;
    if (minY < ce.minY) ce.minY = minY;
    if (maxX > ce.maxX) ce.maxX = maxX;
    if (maxY > ce.maxY) ce.maxY = maxY;
  }

  const counties: CountySummary[] = Array.from(countyMap.values())
    .map((c) => ({
      label: c.label,
      wards: c.wards,
      pop: c.pop,
      voters: c.voters,
      area: c.area,
      density: c.area > 0 ? c.pop / c.area : 0,
      ratio: c.pop > 0 ? (c.voters / c.pop) * 100 : 0,
      flags: c.flags,
      cx: c.cxSum / c.areaWeight,
      cy: c.cySum / c.areaWeight,
      bbox: [c.minX, c.minY, c.maxX, c.maxY] as const,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const nat = {} as Record<MetricKey, MetricRanks>;
  const cty = {} as Record<MetricKey, CountyMetricRanks>;

  for (const mk of METRIC_ORDER) {
    const sortedNat = features
      .filter((f) => getMetricValue(f, mk) !== null)
      .sort((a, b) => (getMetricValue(b, mk) ?? 0) - (getMetricValue(a, mk) ?? 0));
    const natMap = new Int32Array(features.length).fill(-1);
    for (let idx = 0; idx < sortedNat.length; idx++) {
      natMap[sortedNat[idx].id] = idx + 1;
    }
    nat[mk] = {
      map: natMap,
      total: sortedNat.length,
      max: sortedNat.length ? (getMetricValue(sortedNat[0], mk) ?? 1) : 1,
    };

    const ctyMap = new Int32Array(features.length).fill(-1);
    const totals: Record<string, number> = {};
    for (const c of counties) {
      const list = features
        .filter((f) => f.countyLabel === c.label && getMetricValue(f, mk) !== null)
        .sort((a, b) => (getMetricValue(b, mk) ?? 0) - (getMetricValue(a, mk) ?? 0));
      totals[c.label] = list.length;
      for (let idx = 0; idx < list.length; idx++) {
        ctyMap[list[idx].id] = idx + 1;
      }
    }
    cty[mk] = { map: ctyMap, totals };
  }

  return {
    features,
    counties,
    constituencies: Array.from(constSet).sort((a, b) => a.localeCompare(b)),
    flagCounts,
    missingUids,
    worldBbox: [wMinX, wMinY, wMaxX, wMaxY],
    ranks: { nat, cty },
    nationalStats: {
      wards: features.length,
      counties: counties.length,
      constituencies: constSet.size,
      pop: totPop,
      voters: totVoters,
      area: totArea,
      density: totArea > 0 ? totPop / totArea : 0,
      ratio: totPop > 0 ? (totVoters / totPop) * 100 : 0,
    },
  };
}

/** Builds Canvas2D Path2D objects in Mercator world coordinates (browser-only). */
export function buildFeaturePaths(features: readonly WardFeature[]): Path2D[] {
  return features.map((feat) => {
    const path = new Path2D();
    for (let pi = 0; pi < feat.polys.length; pi++) {
      const rings = feat.polys[pi];
      for (let ri = 0; ri < rings.length; ri++) {
        const ring = rings[ri];
        for (let k = 0; k < ring.length; k++) {
          if (k === 0) path.moveTo(ring[k][0], ring[k][1]);
          else path.lineTo(ring[k][0], ring[k][1]);
        }
        path.closePath();
      }
    }
    return path;
  });
}
