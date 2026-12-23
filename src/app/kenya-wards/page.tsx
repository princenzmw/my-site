import type { Metadata } from "next";
import { SITE } from "@/lib/portfolio";
import { WardAtlasApp } from "@/components/ward-atlas/ward-atlas-app";

export const metadata: Metadata = {
  title: "Kenya 1,450-Ward Atlas",
  description:
    "Interactive explorer for all 1,450 Kenyan County Assembly Wards across 47 counties: 2019 KNBS population, EPSG:6933 density, 2022 IEBC voters, and DHIS2 UIDs.",
  alternates: { canonical: "/kenya-wards" },
  openGraph: {
    type: "website",
    title: "Kenya 1,450-Ward Atlas | Prince Nzamuwe",
    description:
      "Explore all 1,450 Kenyan wards across 47 counties with calibrated 2019 KNBS population, 2022 IEBC voters, anomaly beacons, bivariate analytics, and CSV/GeoJSON export.",
    url: "/kenya-wards",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Kenya 1,450-Ward Atlas" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kenya 1,450-Ward Atlas | Prince Nzamuwe",
    description:
      "Interactive geospatial explorer for 1,450 Kenyan County Assembly Wards, built by Prince Nzamuwe.",
    images: [SITE.ogImage],
  },
};

const datasetJsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "Calibrated 2019 Population Denominators, 2022 IEBC Voter Benchmarks, and DHIS2 Identifiers for All 1,450 County Assembly Wards Across Kenya's 47 Counties",
  description:
    "Dasymetric 100m WorldPop population counts raked within each of Kenya's 47 counties to exact 2019 KNBS Census totals (47,564,316), paired with 2022 IEBC registered voters (22,102,532), EPSG:6933 land areas (580,895.72 km2), and DHIS2 ward identifiers.",
  url: `${SITE.url}/kenya-wards`,
  license: "https://creativecommons.org/licenses/by/4.0/",
  creator: {
    "@type": "Person",
    name: SITE.name,
    url: `${SITE.url}/`,
    sameAs: SITE.orcid,
  },
  spatialCoverage: "Kenya",
  distribution: {
    "@type": "DataDownload",
    encodingFormat: "application/geo+json",
    contentUrl: `${SITE.url}/kenya-wards/kenya_1450_wards_simplified.geojson`,
  },
};

export default function KenyaWardsPage() {
  return (
    <>
      <h1 className="sr-only">
        Kenya 1,450-Ward Population and Voter Atlas (47 counties, 47,564,316 calibrated 2019 KNBS
        residents, 22,102,532 IEBC registered voters, 580,895.72 km2 EPSG:6933)
      </h1>
      <WardAtlasApp />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />
    </>
  );
}
