import type { FlagMeta, MetricKey, MetricMeta, RampKey, RampMeta } from "./types";

export const WORLD_SCALE = 100;
export const GEOJSON_URL = "/kenya-wards/kenya_1450_wards_simplified.geojson";

export const METRIC_ORDER: readonly MetricKey[] = [
  "KNBS_2019_Calibrated_Pop_Int",
  "Density_Per_km2",
  "IEBC_Registered_Voters_2022",
  "Voters_Per_100_Residents",
];

export const METRICS: Record<MetricKey, MetricMeta> = {
  KNBS_2019_Calibrated_Pop_Int: {
    short: "Population",
    label: "2019 Calibrated Population",
    unit: "residents",
    dec: 0,
    breaks: [15000, 25000, 32000, 42000, 55000],
    defaultRamp: "orbital",
    urlKey: "pop",
  },
  Density_Per_km2: {
    short: "Density",
    label: "Population Density",
    unit: "people/km²",
    dec: 1,
    breaks: [50, 150, 400, 1000, 5000],
    defaultRamp: "thermal",
    urlKey: "density",
  },
  IEBC_Registered_Voters_2022: {
    short: "Voters",
    label: "2022 IEBC Registered Voters",
    unit: "voters",
    dec: 0,
    breaks: [8000, 12000, 15500, 20000, 30000],
    defaultRamp: "lidar",
    urlKey: "voters",
  },
  Voters_Per_100_Residents: {
    short: "Voter Ratio",
    label: "Voters per 100 Residents",
    unit: "per 100",
    dec: 2,
    breaks: [15, 35, 45, 55, 100],
    defaultRamp: "diverging",
    urlKey: "ratio",
  },
};

export const RAMP_ORDER: readonly RampKey[] = ["orbital", "thermal", "lidar", "diverging"];

export const RAMPS: Record<RampKey, RampMeta> = {
  orbital: {
    label: "Orbital",
    colors: ["#0b2247", "#0c4a6e", "#0284c7", "#06b6d4", "#67e8f9", "#fef08a"],
  },
  thermal: {
    label: "Thermal",
    colors: ["#1c1347", "#4c1d95", "#9d174d", "#ea580c", "#facc15", "#fef9c3"],
  },
  lidar: {
    label: "Lidar",
    colors: ["#062e2c", "#065f46", "#059669", "#10b981", "#6ee7b7", "#ecfdf5"],
  },
  diverging: {
    label: "Diverging",
    colors: ["#d97706", "#78350f", "#1e3a5f", "#0284c7", "#38bdf8", "#fb7185"],
  },
};

export const FLAG_ORDER: readonly string[] = [
  "ALL",
  "ok",
  "high_voter_ratio_gt100",
  "low_voter_ratio_lt15",
  "worldpop_zero_footprint_border",
];

export const FLAG_META: Record<string, FlagMeta> = {
  ALL: { label: "All", color: "#22d3ee", note: "" },
  ok: {
    label: "Verified ok",
    color: "#34d399",
    note: "Voter-to-resident ratio sits between 15 and 100 per 100 residents with positive WorldPop constrained population.",
  },
  high_voter_ratio_gt100: {
    label: ">100 / 100",
    color: "#fb7185",
    note: "More registered voters (2022) than raked census residents (2019). Common in CBD, industrial, and market wards where daytime commuters register where they work.",
  },
  low_voter_ratio_lt15: {
    label: "<15 / 100",
    color: "#fbbf24",
    note: "Fewer than 15 registered voters per 100 residents. Primarily refugee-hosting or pastoralist border wards where non-citizen, mobile, or younger populations dominate census and satellite counts.",
  },
  worldpop_zero_footprint_border: {
    label: "Zero-pop border",
    color: "#a78bfa",
    note: "WorldPop 100m building-constrained raster assigns 0 residents near the Ilemi Triangle border despite 3,684 IEBC registered voters. Ratio is intentionally blank (N/A).",
  },
};

export const COUNTY_DISPLAY_MAP: Record<string, string> = {
  muranga: "Murang'a",
  "elgeyo-marakwet": "Elgeyo-Marakwet",
  "tharaka-nithi": "Tharaka-Nithi",
  "taita taveta": "Taita Taveta",
  "trans nzoia": "Trans Nzoia",
  "tana river": "Tana River",
  "west pokot": "West Pokot",
  "homa bay": "Homa Bay",
  "uasin gishu": "Uasin Gishu",
};

export const FOCUS_PRESETS = [
  { key: "kenya", label: "Kenya" },
  { key: "nairobi", label: "Nairobi" },
  { key: "mombasa", label: "Mombasa" },
  { key: "kisumu", label: "Kisumu" },
  { key: "nakuru", label: "Nakuru" },
  { key: "kibish", label: "Kibish" },
  { key: "dadaab", label: "Dadaab" },
] as const;

export const NOTABLE_OUTLIERS = [
  { label: "Nairobi Central (297/100)", rawName: "NAIROBI CENTRAL" },
  { label: "Mathare North (162k/km²)", rawName: "MATHARE NORTH" },
  { label: "Kamenu (103k pop)", rawName: "KAMENU" },
  { label: "Kibish (0 pop border)", rawName: "KIBISH" },
  { label: "Jarajila (3.9/100)", rawName: "JARAJILA" },
] as const;

export const EXPORT_COLUMNS = [
  "county",
  "IEBC_Constituency",
  "IEBC_Ward_Code",
  "IEBC_Ward_Name",
  "uid",
  "Area_km2_EPSG6933",
  "KNBS_2019_Calibrated_Pop_Int",
  "Density_Per_km2",
  "IEBC_Registered_Voters_2022",
  "Voters_Per_100_Residents",
  "Quality_Flag",
] as const;
