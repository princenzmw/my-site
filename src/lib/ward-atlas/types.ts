export type MetricKey =
  | "KNBS_2019_Calibrated_Pop_Int"
  | "Density_Per_km2"
  | "IEBC_Registered_Voters_2022"
  | "Voters_Per_100_Residents";

export type ScaleMode = "domain" | "quantile" | "log";
export type RampKey = "orbital" | "thermal" | "lidar" | "diverging";
export type QualityFlag =
  | "ok"
  | "high_voter_ratio_gt100"
  | "low_voter_ratio_lt15"
  | "worldpop_zero_footprint_border"
  | (string & {});

export type DrawerTab = "inspect" | "rankings" | "analytics" | "audit";
export type MobileView = "map" | "filters" | "drawer";
export type RankMetricKey = "ACTIVE" | MetricKey | "Area_km2_EPSG6933";

export interface RawWardProperties {
  county?: string | null;
  County_Shapefile?: string | null;
  IEBC_Constituency?: string | null;
  IEBC_Ward_Code?: number | string | null;
  IEBC_Ward_Name?: string | null;
  ward?: string | null;
  uid?: string | null;
  Area_km2_EPSG6933?: number | null;
  KNBS_2019_Calibrated_Pop_Int?: number | null;
  Density_Per_km2?: number | null;
  IEBC_Registered_Voters_2022?: number | null;
  Voters_Per_100_Residents?: number | null;
  Quality_Flag?: string | null;
  [key: string]: unknown;
}

export interface GeoJsonPolygonGeometry {
  type: "Polygon";
  coordinates: number[][][];
}

export interface GeoJsonMultiPolygonGeometry {
  type: "MultiPolygon";
  coordinates: number[][][][];
}

export interface RawWardFeature {
  type: "Feature";
  properties: RawWardProperties;
  geometry: GeoJsonPolygonGeometry | GeoJsonMultiPolygonGeometry | null;
}

export interface RawWardFeatureCollection {
  type: "FeatureCollection";
  features: RawWardFeature[];
}

export interface MetricMeta {
  short: string;
  label: string;
  unit: string;
  dec: number;
  breaks: readonly [number, number, number, number, number];
  defaultRamp: RampKey;
  urlKey: string;
}

export interface RampMeta {
  label: string;
  colors: readonly [string, string, string, string, string, string];
}

export interface FlagMeta {
  label: string;
  color: string;
  note: string;
}

export type Point2D = readonly [number, number];
export type BBox = readonly [number, number, number, number];

export interface WardFeature {
  id: number;
  raw: RawWardFeature;
  props: RawWardProperties;
  polys: Point2D[][][];
  bbox: BBox;
  centroid: Point2D;
  mercArea: number;
  rawCounty: string;
  countyLabel: string;
  wardRaw: string;
  wardLabel: string;
  constituency: string;
  uid: string | null;
  code: string | null;
  flag: QualityFlag;
  pop: number | null;
  density: number | null;
  voters: number | null;
  ratio: number | null;
  area: number | null;
  searchKey: string;
}

export interface CountySummary {
  label: string;
  wards: number;
  pop: number;
  voters: number;
  area: number;
  density: number;
  ratio: number;
  flags: number;
  cx: number;
  cy: number;
  bbox: BBox;
}

export interface MissingUidEntry {
  ward: string;
  county: string;
  code: string | null;
}

export interface MetricRanks {
  map: Int32Array;
  total: number;
  max: number;
}

export interface CountyMetricRanks {
  map: Int32Array;
  totals: Record<string, number>;
}

export interface AtlasDataset {
  features: WardFeature[];
  counties: CountySummary[];
  constituencies: string[];
  flagCounts: Record<string, number>;
  missingUids: MissingUidEntry[];
  worldBbox: BBox;
  ranks: {
    nat: Record<MetricKey, MetricRanks>;
    cty: Record<MetricKey, CountyMetricRanks>;
  };
  nationalStats: {
    wards: number;
    counties: number;
    constituencies: number;
    pop: number;
    voters: number;
    area: number;
    density: number;
    ratio: number;
  };
}

export interface ColorResult {
  colors: string[];
  bins: Int8Array;
  breaks: number[];
  binCounts: [number, number, number, number, number, number];
  logMin: number;
  logMax: number;
}

export interface LayerToggles {
  anomalies: boolean;
  labels: boolean;
  grid: boolean;
  borders: boolean;
  glow: boolean;
}

export interface CameraState {
  x: number;
  y: number;
  s: number;
}

export interface ViewportInsets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface SliceSummary {
  wards: number;
  counties: number;
  pop: number;
  voters: number;
  area: number;
  density: number;
  ratio: number;
  popSharePct: number;
}
