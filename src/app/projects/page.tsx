import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Github, Hammer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageShell } from "@/components/site/page-shell";
import { SectionHeading } from "@/components/site/section-heading";
import { ShippedBuildsGrid } from "@/components/site/shipped-builds-grid";
import { OpenSourceList } from "@/components/site/open-source-list";
import { OPEN_SOURCE, PROJECTS, SHIPPED_BUILDS, SITE } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Four flagship case studies plus MeritVane, SokoRelay, NuktaQR, hybrid AI, TimescaleDB, COBOL, and Solana builds backed by live deployments and tests.",
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    title: "Projects | Prince Nzamuwe",
    description:
      "Four flagship case studies plus MeritVane, SokoRelay, NuktaQR, hybrid AI, TimescaleDB, COBOL, and Solana builds backed by live deployments.",
    url: "/projects",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Projects | Prince Nzamuwe" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects | Prince Nzamuwe",
    description:
      "Credio, FinAccess Kenya, DukaPulse, Mzigo Chakula, MeritVane, SokoRelay, NuktaQR, and data-engineering builds.",
    images: [SITE.ogImage],
  },
};

export default function ProjectsPage() {
  return (
    <PageShell>
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Flagship case studies"
            title="Every build, one page"
            description="Four core systems with full architecture write-ups, production captures, and test receipts, followed by shipped hackathon and tooling builds."
            level="h1"
          />

          <ul className="reveal-view mx-auto mt-12 max-w-4xl space-y-4">
            {PROJECTS.map((p) => {
              const inDev = p.status === "in-development";
              return (
                <li
                  key={p.id}
                  className="lift rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md hover:shadow-primary/5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/projects/${p.id}`}
                          className="text-lg font-bold tracking-tight hover:text-primary hover:underline underline-offset-4"
                        >
                          {p.name}
                        </Link>
                        {inDev ? (
                          <Badge variant="outline" className="border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                            <Hammer className="mr-1 h-3 w-3" aria-hidden />
                            In development
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
                            Live
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.tagline}</p>
                      <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label={`Key metrics for ${p.name}`}>
                        {p.metrics.map((m) => (
                          <li
                            key={m}
                            className="rounded-md border bg-background/60 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground/80"
                          >
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3 self-start sm:self-center">
                      {p.demo && (
                        <a
                          href={p.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-pla={`index-demo-${p.id}`}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-primary" aria-hidden />
                          Live app
                        </a>
                      )}
                      <Link
                        href={`/projects/${p.id}`}
                        data-pla={`index-case-study-${p.id}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/15"
                      >
                        Case study
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="shipped-builds" className="border-t bg-muted/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="More shipped systems"
            title="Live products, AI apps & protocol builds"
            description="Production platforms and focused builds across hiring infrastructure, multi-agent procurement, dynamic QR prepress, hybrid on-device AI, mainframe interpretation, TimescaleDB vector search, and Solana."
          />
          <ShippedBuildsGrid builds={SHIPPED_BUILDS} />
        </div>
      </section>

      <section className="border-t py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Open source"
            title="Upstream contributions"
            description="Merged code and CI-verified pull requests across Python data and localization ecosystems."
          />
          <div className="mt-10">
            <OpenSourceList items={OPEN_SOURCE} />
          </div>
          <p className="mt-10 text-center text-sm leading-relaxed text-muted-foreground">
            All source repositories live on{" "}
            <a
              href="https://github.com/princenzmw"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
            >
              <Github className="h-3.5 w-3.5" aria-hidden />
              github.com/princenzmw
            </a>
            .
          </p>
        </div>
      </section>
    </PageShell>
  );
}
