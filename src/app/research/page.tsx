import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/page-shell";
import { SectionHeading } from "@/components/site/section-heading";
import { PublicationCard } from "@/components/site/publication-card";
import { BibtexCopy } from "@/components/site/bibtex-copy";
import { PUBLICATIONS, SITE } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Working papers, demographic sampling audits, BibTeX citations, and open Zenodo replication datasets by Prince Nzamuwe (ORCID 0009-0003-0946-0097).",
  alternates: { canonical: "/research" },
  openGraph: {
    type: "website",
    title: "Research | Prince Nzamuwe",
    description:
      "Working papers, demographic sampling audits, BibTeX citations, and open Zenodo replication datasets archived with persistent DOIs.",
    url: "/research",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Research | Prince Nzamuwe" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Research | Prince Nzamuwe",
    description:
      "Working papers, methodological audits, and open Zenodo replication packages by Prince Nzamuwe.",
    images: [SITE.ogImage],
  },
};

export default function ResearchPage() {
  const lead = PUBLICATIONS[0];

  return (
    <PageShell>
      <section className="relative overflow-hidden border-b" aria-labelledby="research-heading">
        <div aria-hidden className="bg-grid absolute inset-0" />
        <div aria-hidden className="bg-glow absolute inset-0" />
        <div className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Research</p>
            <Button asChild variant="outline" size="sm" className="min-h-9">
              <a href={SITE.orcid} target="_blank" rel="noopener noreferrer" data-pla="orcid-badge">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ORCID 0009-0003-0946-0097
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </Button>
          </div>

          <h1 id="research-heading" className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Publications & open replication
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Every paper links directly to its open preprint, replication code, and archived datasets under persistent DOIs.
          </p>

          <div className="mt-10 space-y-6">
            {PUBLICATIONS.map((pub) => (
              <PublicationCard key={pub.id} publication={pub} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-10">
          <div>
            <SectionHeading
              kicker="Audit highlights"
              title="Three empirical contrasts"
              description="Headline measurements from auditing 10 Nairobi single-motherhood studies against 2008-2022 KDHS and 2019 KNBS benchmarks."
            />
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {lead.contrasts.map((item, idx) => (
                <article key={item.label} className="rounded-xl border bg-card p-5 shadow-xs">
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    0{idx + 1} · Contrast
                  </Badge>
                  <h3 className="mt-3 text-base font-bold tracking-tight">{item.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-primary/25 bg-card p-6 shadow-xs">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <Badge variant="secondary" className="font-mono text-[11px]">
                  Interactive dataset, CC BY 4.0
                </Badge>
                <h2 className="text-xl font-bold tracking-tight">Kenya 1,450-Ward Population & Voter Atlas</h2>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                  All 1,450 County Assembly Wards across 47 counties calibrated to 2019 KNBS Census totals (47,564,316), paired with 2022 IEBC registered voters (22,102,532), EPSG:6933 land areas, and DHIS2 UIDs.
                </p>
              </div>
              <Button asChild size="sm" className="min-h-10 shrink-0">
                <Link href="/kenya-wards" data-pla="kenya-wards-atlas">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  Launch atlas
                </Link>
              </Button>
            </div>
          </div>

          <BibtexCopy bibtex={lead.bibtex} />
        </div>
      </section>
    </PageShell>
  );
}
