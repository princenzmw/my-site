import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/page-shell";
import { SectionHeading } from "@/components/site/section-heading";
import { ABOUT, COURSEWORK, OPEN_SOURCE, PUBLICATIONS, SITE, SKILLS } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "About",
  description:
    "Who Prince Nzamuwe is: a Nairobi-based data science student who ships tested, documented projects. Training at Andela's ATLP, Ida Technology, and ALX.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    title: "About | Prince Nzamuwe",
    description:
      "Who Prince Nzamuwe is: a Nairobi-based data science student who ships tested, documented projects. Training at Andela's ATLP, Ida Technology, and ALX.",
    url: "/about",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Prince Nzamuwe | Data Scientist & ML Engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About | Prince Nzamuwe",
    description:
      "Who Prince Nzamuwe is: a Nairobi-based data science student who ships tested, documented projects.",
    images: [SITE.ogImage],
  },
};

export default function AboutPage() {
  const leadPub = PUBLICATIONS[0];

  return (
    <PageShell>
      {/* ============================== STORY ============================= */}
      <section className="relative overflow-hidden border-b" aria-labelledby="about-heading">
        <div aria-hidden className="bg-grid absolute inset-0" />
        <div aria-hidden className="bg-glow absolute inset-0" />
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[1.35fr_0.65fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">{ABOUT.kicker}</p>
              <h1 id="about-heading" className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                About Prince Nzamuwe
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{ABOUT.title}</p>

              <div className="mt-10 max-w-prose space-y-5 text-base leading-relaxed">
                {ABOUT.paragraphs.map((p) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
              </div>

              <div className="mt-10 rounded-xl border bg-card p-5">
                <p className="flex items-start gap-3 text-sm leading-relaxed">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  {ABOUT.currently}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="outline" className="border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  <span className="pulse-dot relative mr-1.5 inline-flex h-2 w-2 rounded-full bg-emerald-500 text-emerald-500" aria-hidden />
                  Building MeritVane
                </Badge>
                <Badge variant="outline" className="border-blue-600/40 bg-blue-500/10 text-blue-700 dark:text-blue-400">
                  {OPEN_SOURCE.filter((p) => p.status === "merged").length} merged OSS PRs
                </Badge>
                <a
                  href={SITE.orcid}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 font-mono text-xs text-muted-foreground hover:border-primary hover:text-primary"
                >
                  ORCID 0009-0003-0946-0097
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
                <Badge variant="outline" className="text-muted-foreground">
                  {SITE.location}
                </Badge>
              </div>
            </div>

            <figure className="mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl border bg-card p-2 shadow-sm lg:mx-0 lg:max-w-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/prince-portrait.webp"
                alt="Portrait of Prince Nzamuwe, Data Science student and ML engineer in Nairobi"
                width={732}
                height={915}
                className="aspect-[4/5] w-full rounded-xl object-cover object-top"
              />
              <figcaption className="px-2 pt-2.5 pb-1 text-center font-mono text-[11px] text-muted-foreground">
                Prince Nzamuwe · {SITE.location}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ============================== SKILLS ============================ */}
      <section id="skills" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Skills"
            title="Evidence over percentages"
            description="No “Python 95%” bars. Every group links to the project or PR that proves it: if I list it, you can watch me use it."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {SKILLS.map((group, i) => (
              <div
                key={group.area}
                style={{ animationDelay: `${i * 80}ms` }}
                className="reveal-view lift flex flex-col rounded-xl border bg-card p-6 shadow-sm hover:shadow-md hover:shadow-primary/5"
              >
                <h3 className="font-semibold tracking-tight">{group.area}</h3>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {group.tools.map((t) => (
                    <li key={t}>
                      <Badge variant="secondary" className="font-normal">
                        {t}
                      </Badge>
                    </li>
                  ))}
                </ul>
                <a
                  href={group.proof.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 border-t pt-4 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Proof: {group.proof.label}
                  <span aria-hidden className="transition-transform group-hover:translate-x-0.5">↗</span>
                </a>
              </div>
            ))}
          </div>

          {/* USIU coursework ticker */}
          <div
            className="marquee marquee-mask reveal-view mt-10 overflow-hidden rounded-xl border bg-card/60 py-3.5"
            aria-label="Relevant coursework at USIU-Africa"
          >
            <div className="marquee-track flex w-max items-center gap-3 px-3">
              {[...COURSEWORK, ...COURSEWORK].map((c, i) => (
                <span
                  key={`${c}-${i}`}
                  aria-hidden={i >= COURSEWORK.length}
                  className="flex items-center gap-3 whitespace-nowrap font-mono text-sm text-muted-foreground"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary/60" aria-hidden />
                  {c}
                  <span aria-hidden className="text-border">·</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================== RESEARCH CALLOUT ===================== */}
      <section className="border-t bg-muted/40 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex flex-col gap-5 rounded-xl border bg-card p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary">
                <BookOpen className="h-3.5 w-3.5" aria-hidden />
                {leadPub.venue}
              </p>
              <h2 className="text-lg font-bold tracking-tight">{leadPub.title}</h2>
              <p className="text-sm text-muted-foreground">
                Full SocArXiv preprint, Zenodo replication data, key empirical contrasts, and BibTeX citation.
              </p>
            </div>
            <Button asChild className="min-h-11 shrink-0">
              <Link href="/research">
                View Research
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
