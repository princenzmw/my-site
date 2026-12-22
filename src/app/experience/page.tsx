import type { Metadata } from "next";
import { Award, GraduationCap, MapPin } from "lucide-react";
import { PageShell } from "@/components/site/page-shell";
import { SectionHeading } from "@/components/site/section-heading";
import { OpenSourceList } from "@/components/site/open-source-list";
import { CERTIFICATIONS, EDUCATION, EXPERIENCE, OPEN_SOURCE, SITE } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Building MeritVane, independent research and open-source PRs, Andela's ATLP, Ida Technology, and MLH Builders Week, plus education and certifications.",
  alternates: { canonical: "/experience" },
  openGraph: {
    type: "website",
    title: "Experience | Prince Nzamuwe",
    description:
      "Building MeritVane, independent research and open-source PRs, Andela's ATLP, Ida Technology, and MLH Builders Week, plus education and certifications.",
    url: "/experience",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Experience | Prince Nzamuwe" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Experience | Prince Nzamuwe",
    description:
      "MeritVane, open-source PRs, ATLP, Ida Technology, and MLH Builders Week in Nairobi.",
    images: [SITE.ogImage],
  },
};

export default function ExperiencePage() {
  return (
    <PageShell>
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Experience"
            title="The honest timeline"
            description="Training that shipped real features in Agile teams on real codebases, then independent projects that prove it stuck."
            level="h1"
          />

          <ol className="reveal-view relative mx-auto mt-12 max-w-3xl space-y-10 border-l-2 border-primary/25 pl-6 sm:pl-8">
            {EXPERIENCE.map((e) => (
              <li key={e.title} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full border-[3px] border-primary bg-background sm:-left-[41px]"
                />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold tracking-tight">{e.title}</h3>
                  <p className="font-mono text-sm text-muted-foreground">{e.period}</p>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" aria-hidden />
                  {e.org}
                </p>
                <ul className="mt-2.5 space-y-1.5">
                  {e.points.map((pt) => (
                    <li key={pt.slice(0, 32)} className="flex items-start gap-2 text-sm leading-relaxed">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          {/* Education + certifications */}
          <div className="reveal-view mx-auto mt-14 grid max-w-3xl gap-6 md:grid-cols-2">
            <div className="rounded-xl border bg-card p-6">
              <h2 className="flex items-center gap-2 font-semibold tracking-tight">
                <GraduationCap className="h-5 w-5 text-primary" aria-hidden />
                Education
              </h2>
              <ul className="mt-4 space-y-4">
                {EDUCATION.map((ed) => (
                  <li key={ed.title}>
                    <p className="font-medium leading-snug">{ed.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{ed.org}</p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">{ed.period}</p>
                    {ed.points.length > 0 && (
                      <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-muted-foreground">
                        {ed.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border bg-card p-6">
              <h2 className="flex items-center gap-2 font-semibold tracking-tight">
                <Award className="h-5 w-5 text-primary" aria-hidden />
                Certifications
              </h2>
              <ul className="mt-4 space-y-3">
                {CERTIFICATIONS.map((c) => (
                  <li key={c.name} className="flex items-start justify-between gap-3 text-sm">
                    <a
                      href={c.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium leading-snug underline-offset-4 hover:text-primary hover:underline"
                    >
                      {c.name}
                    </a>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">{c.issuer}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="reveal-view mx-auto mt-14 max-w-4xl">
            <SectionHeading
              kicker="Upstream engineering"
              title="Open-source pull requests"
              description="Merged and CI-verified upstream contributions alongside core projects."
            />
            <div className="mt-8">
              <OpenSourceList items={OPEN_SOURCE} />
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
