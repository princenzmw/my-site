import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  buildCsv,
  buildDataset,
  buildUrlQuery,
  computeColors,
  csvCell,
  filterFeatures,
  hitTestFeature,
  mercX,
  mercY,
  normalizeCounty,
  normalizeWard,
  parseUrlState,
  searchWards,
  type RawWardFeatureCollection,
} from "../src/lib/ward-atlas";

const geoPath = fileURLToPath(
  new URL("../public/kenya-wards/kenya_1450_wards_simplified.geojson", import.meta.url),
);

describe("ward-atlas normalization & formatting", () => {
  it("normalizes mixed-case county names cleanly", () => {
    expect(normalizeCounty("BARINGO")).toBe("Baringo");
    expect(normalizeCounty("ELGEYO-MARAKWET")).toBe("Elgeyo-Marakwet");
    expect(normalizeCounty("THARAKA-NITHI")).toBe("Tharaka-Nithi");
    expect(normalizeCounty("Muranga")).toBe("Murang'a");
    expect(normalizeCounty("Homa Bay")).toBe("Homa Bay");
  });

  it("normalizes ward names while preserving separators", () => {
    expect(normalizeWard("NORTH KAMAGAMBO")).toBe("North Kamagambo");
    expect(normalizeWard("MATOPENI/SPRING VALLEY")).toBe("Matopeni/Spring Valley");
    expect(normalizeWard("  WABERA  ")).toBe("Wabera");
  });

  it("escapes CSV cells with commas, quotes, or newlines", () => {
    expect(csvCell("Wabera")).toBe("Wabera");
    expect(csvCell("A, B")).toBe('"A, B"');
    expect(csvCell('Say "Hi"')).toBe('"Say ""Hi"""');
    expect(csvCell(null)).toBe("");
  });
});

describe("ward-atlas geometry, holes, and URL state", () => {
  it("respects polygon hole parity during hit testing", () => {
    const fc: RawWardFeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: {
            county: "Nairobi",
            IEBC_Ward_Name: "Outer Ring",
            IEBC_Constituency: "Test",
            KNBS_2019_Calibrated_Pop_Int: 1000,
          },
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [0, 0],
                [10, 0],
                [10, 10],
                [0, 10],
                [0, 0],
              ],
              [
                [3, 3],
                [7, 3],
                [7, 7],
                [3, 7],
                [3, 3],
              ],
            ],
          },
        },
      ],
    };
    const ds = buildDataset(fc);
    const feat = ds.features[0];
    expect(hitTestFeature(feat, mercX(1.5), mercY(1.5))).toBe(true);
    expect(hitTestFeature(feat, mercX(5), mercY(5))).toBe(false);
    expect(hitTestFeature(feat, mercX(12), mercY(5))).toBe(false);
  });

  it("round-trips deep-link URL query parameters", () => {
    const qs = buildUrlQuery({
      metric: "Density_Per_km2",
      scaleMode: "quantile",
      ramp: "lidar",
      county: "Nairobi",
      constituency: "Starehe",
      flag: "high_voter_ratio_gt100",
      wardCode: "1439",
    });
    const parsed = parseUrlState(`?${qs}`);
    expect(parsed).toEqual({
      metric: "Density_Per_km2",
      scaleMode: "quantile",
      ramp: "lidar",
      county: "Nairobi",
      constituency: "Starehe",
      flag: "high_voter_ratio_gt100",
      ward: "1439",
    });
  });
});

describe("ward-atlas real 1,450-ward GeoJSON integrity", () => {
  const raw = JSON.parse(readFileSync(geoPath, "utf8")) as RawWardFeatureCollection;
  const ds = buildDataset(raw);

  it("loads exact national totals across 1,450 wards and 47 counties", () => {
    expect(ds.nationalStats.wards).toBe(1450);
    expect(ds.nationalStats.counties).toBe(47);
    expect(ds.nationalStats.constituencies).toBe(289);
    expect(ds.nationalStats.pop).toBe(47564316);
    expect(ds.nationalStats.voters).toBe(22102532);
    expect(ds.counties.map((c) => c.label)).toEqual(
      [...ds.counties.map((c) => c.label)].sort((a, b) => a.localeCompare(b)),
    );
  });

  it("tracks exact quality flag counts and missing DHIS2 UIDs", () => {
    expect(ds.flagCounts.ok).toBe(1406);
    expect(ds.flagCounts.high_voter_ratio_gt100).toBe(22);
    expect(ds.flagCounts.low_voter_ratio_lt15).toBe(21);
    expect(ds.flagCounts.worldpop_zero_footprint_border).toBe(1);
    expect(ds.missingUids).toHaveLength(2);
  });

  it("computes bins, ranks, search, filtering, and CSV export accurately", () => {
    const mathare = searchWards(ds.features, "MATHARE NORTH", 1)[0];
    expect(mathare.countyLabel).toBe("Nairobi");
    expect(ds.ranks.nat.Density_Per_km2.map[mathare.id]).toBe(1);

    const { filtered, filteredSet } = filterFeatures(ds.features, "Nairobi", "ALL", "ALL");
    expect(filtered).toHaveLength(85);

    const colors = computeColors(
      ds.features,
      filtered,
      filteredSet,
      "Voters_Per_100_Residents",
      "quantile",
      "diverging",
      false,
    );
    const totalBinned = colors.binCounts.reduce((a, b) => a + b, 0);
    expect(totalBinned).toBe(85);

    const kibish = ds.features.find((f) => f.flag === "worldpop_zero_footprint_border");
    expect(kibish?.ratio).toBeNull();
    expect(colors.bins[kibish!.id]).toBe(-1);

    const csv = buildCsv(filtered);
    expect(csv.split("\n")).toHaveLength(86);
  });
});
