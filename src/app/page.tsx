import Link from "next/link";
import {
  ArrowRight,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/page-shell";
import { SectionHeading } from "@/components/site/section-heading";
import { ProjectCard } from "@/components/site/project-card";
import { PublicationCard } from "@/components/site/publication-card";
import { OpenSourceList } from "@/components/site/open-source-list";
import { RoleRotator } from "@/components/site/role-rotator";
import dynamic from "next/dynamic";

const CountUp = dynamic(() => import("@/components/site/count-up").then((m) => m.CountUp));
import { CopyEmail } from "@/components/site/copy-email";
const RocPanel = dynamic(
  () => import("@/components/site/roc-panel").then((m) => m.RocPanel),
  {
    loading: () => (
      <div
        className="w-full max-w-lg min-h-[792px] lg:min-h-[868px] rounded-2xl border bg-card/60 shadow-xl shadow-primary/5"
        aria-hidden="true"
      />
    ),
  }
);
import { HeroRocBg } from "@/components/site/hero-roc-bg";
import { CONTACT, HERO, OPEN_SOURCE, PROJECTS, PUBLICATIONS, SHIPPED_BUILDS, SITE, STATS } from "@/lib/portfolio";

const CHANNELS = [
  { icon: Linkedin, label: "LinkedIn", value: "in/princenzmw", href: SITE.linkedin, pla: "linkedin" },
  { icon: Github, label: "GitHub", value: "github.com/princenzmw", href: SITE.github, pla: "github" },
  { icon: MessageCircle, label: "WhatsApp", value: SITE.phoneDisplay, href: SITE.whatsapp, pla: "whatsapp" },
  { icon: Phone, label: "Phone", value: SITE.phoneDisplay, href: SITE.phoneHref, pla: "phone" },
];

export default function Home() {
  return (
    <PageShell>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden border-b" aria-labelledby="hero-heading">
        <div aria-hidden className="bg-grid absolute inset-0" />
        <div aria-hidden className="bg-glow absolute inset-0" />
        <HeroRocBg />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
              <span className="pulse-dot relative inline-flex h-2 w-2 rounded-full bg-emerald-500 text-emerald-500" aria-hidden />
              {HERO.kicker}
            </p>
            <h1
              id="hero-heading"
              className="mt-5 text-[clamp(2rem,4.5vw+0.5rem,3.5rem)] font-extrabold leading-[1.08] tracking-[-0.025em]"
            >
              {HERO.headline.plain}{" "}
              <RoleRotator words={HERO.headline.rotate} />{" "}
              {HERO.headline.plainAfter}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {HERO.subheadline}
            </p>

            {/* Recruiter-first CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="shine min-h-11">
                <Link href={HERO.primaryCta.href}>
                  {HERO.primaryCta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="min-h-11">
                <a href={HERO.secondaryCta.href} download data-pla="resume-download">
                  <Download className="h-4 w-4" aria-hidden />
                  {HERO.secondaryCta.label}
                </a>
              </Button>
              <Button asChild size="lg" variant="ghost" className="min-h-11">
                <a href={HERO.backendCta.href} download data-pla="resume-backend-download">
                  <Download className="h-4 w-4" aria-hidden />
                  {HERO.backendCta.label}
                </a>
              </Button>
            </div>

            <div className="mt-4">
              <a
                href={HERO.tertiaryCta.href}
                data-pla="email-hero"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                <Mail className="h-4 w-4" aria-hidden />
                {HERO.tertiaryCta.label}: prince@nzamuwe.com
              </a>
            </div>

            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              Every metric on this page links to the repository it came from. Clone it. Rerun it. Check me.
            </p>
          </div>

          {/* Signature moment: Credio's ROC curve on the 30K held-out split */}
          <div className="flex justify-center lg:justify-end">
            <RocPanel />
          </div>
        </div>
      </section>

      {/* =========================== STAT BAND ============================ */}
      <section aria-label="Key results from the repositories" className="cv-auto border-b bg-muted/40">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ animationDelay: `${i * 80}ms` }}
              className="group reveal-view rounded-lg p-2 text-center transition-colors hover:bg-background"
            >
              <p className="font-mono text-2xl font-bold text-primary sm:text-3xl">
                <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                {s.label}
                <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5" aria-hidden>
                  ↗
                </span>
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* ============================ PROJECTS ============================ */}
      <section id="projects" className="cv-auto py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Featured work"
            title="Projects with receipts"
            description="Public repositories you can clone, rerun, and critique. Every flagship card links to its live system and full case study."
            size="large"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PROJECTS.map((project, i) => (
              <div key={project.id} className={i % 2 === 0 ? "lg:col-span-2" : ""}>
                <ProjectCard project={project} style={{ animationDelay: `${i * 80}ms` }} />
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" size="lg" className="min-h-11">
              <Link href="/projects">
                Browse all projects & shipped builds
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ====================== LIVE PLATFORMS ============================ */}
      <section id="platforms" className="cv-auto border-t bg-muted/20 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Live platforms & protocols"
            title="Production systems running today"
            description="Beyond the flagship case studies: MeritVane, NuktaQR, and SokoRelay are live on custom domains and Cloudflare infrastructure."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {SHIPPED_BUILDS.filter((b) => b.highlight).map((b) => (
              <article key={b.id} className="lift flex h-full flex-col rounded-xl border bg-card p-5 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium text-primary">{b.category}</span>
                  <Badge
                    variant="outline"
                    className="shrink-0 border-emerald-600/40 bg-emerald-500/10 text-[11px] text-emerald-700 dark:text-emerald-400"
                  >
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    {b.privateRepo ? "Product" : "Live"}
                  </Badge>
                </div>
                <h3 className="mt-2 text-base font-bold tracking-tight">{b.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.summary}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                  {b.code ? (
                    <a
                      href={b.code}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
                    >
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      Source
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Private repo
                    </span>
                  )}
                  {b.demo && (
                    <a
                      href={b.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {b.privateRepo ? "Visit site" : "Open app"}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/projects#shipped-builds"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              See all {SHIPPED_BUILDS.length} shipped platforms, AI apps, and protocol builds
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================== OPEN SOURCE ========================== */}
      <section id="open-source" className="cv-auto border-t bg-muted/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Open source"
            title="Upstream pull requests"
            description="Merged fixes and CI-verified contributions to Python data, visualization, and localization libraries."
            size="large"
          />
          <div className="mt-10">
            <OpenSourceList items={OPEN_SOURCE} />
          </div>
        </div>
      </section>

      {/* =========================== PUBLICATIONS ========================= */}
      <section id="publications" className="cv-auto border-t py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            kicker="Research"
            title="Publications & working papers"
            description="Working papers, open preprints, and reproducible replication packages archived with DOIs."
            size="large"
          />
          <div className="mx-auto mt-12 max-w-4xl space-y-6">
            {PUBLICATIONS.map((pub, i) => (
              <PublicationCard
                key={pub.id}
                publication={pub}
                style={{ animationDelay: `${i * 80}ms` }}
              />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button asChild variant="outline" size="lg" className="min-h-11">
              <Link href="/research">
                Open Research Hub & BibTeX
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ============================= CONTACT ============================ */}
      <section id="contact" className="cv-auto border-t bg-muted/40 py-20 sm:py-28">
        <div className="reveal-view mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Contact</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Fastest ways to reach me</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            {CONTACT.text}
          </p>

          <div className="mt-8 flex justify-center">
            <CopyEmail email={SITE.email} />
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CHANNELS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                data-pla={l.pla}
                className="lift flex min-h-11 flex-col items-center gap-0.5 rounded-xl border bg-card px-4 py-3.5 transition-shadow hover:shadow-md hover:shadow-primary/5"
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <l.icon className="h-4 w-4 text-primary" aria-hidden />
                  {l.label}
                </span>
                <span className="truncate font-mono text-xs text-muted-foreground">{l.value}</span>
              </a>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="shine min-h-11">
              <Link href="/contact" data-pla="contact-open">
                Use the contact form
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-11">
              <a href={SITE.resume} download data-pla="resume-download">
                <Download className="h-4 w-4" aria-hidden />
                Data Science CV
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-11">
              <a href={SITE.resumeBackend} download data-pla="resume-backend-download">
                <Download className="h-4 w-4" aria-hidden />
                Backend CV
              </a>
            </Button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
