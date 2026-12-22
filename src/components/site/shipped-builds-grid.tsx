"use client";

import * as React from "react";
import { ExternalLink, Github, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ShippedBuild, ShippedBuildCategory } from "@/lib/portfolio";

const CATEGORIES: readonly ("All" | ShippedBuildCategory)[] = [
  "All",
  "ML & AI",
  "Backend & Data Eng",
  "Systems & Web",
];

export function ShippedBuildsGrid({ builds }: { builds: ShippedBuild[] }) {
  const [filter, setFilter] = React.useState<"All" | ShippedBuildCategory>("All");

  const visible = filter === "All" ? builds : builds.filter((b) => b.category === filter);

  return (
    <div>
      <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter additional shipped builds">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          const count = cat === "All" ? builds.length : builds.filter((b) => b.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              aria-pressed={active}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <span>{cat}</span>
              <span className={`font-mono text-[10px] ${active ? "opacity-85" : "text-muted-foreground"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((b) => (
          <article
            key={b.id}
            className="lift flex h-full flex-col rounded-xl border bg-card p-5 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-[11px] font-medium text-primary">{b.category}</span>
              {b.demo ? (
                <Badge
                  variant="outline"
                  className="shrink-0 border-emerald-600/40 bg-emerald-500/10 text-[11px] text-emerald-700 dark:text-emerald-400"
                >
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  {b.privateRepo ? "Live Product" : "Live"}
                </Badge>
              ) : (
                <Badge variant="outline" className="shrink-0 font-mono text-[10px] text-muted-foreground">
                  Repo + CI
                </Badge>
              )}
            </div>

            <h3 className="mt-2 text-base font-bold tracking-tight">{b.name}</h3>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{b.venue}</p>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{b.summary}</p>

            <p className="mt-3 rounded-md border bg-muted/40 px-2.5 py-1.5 font-mono text-[11px] text-foreground/85">
              {b.proofMetric}
            </p>

            <div className="mt-auto pt-4 space-y-3">
              <ul className="flex flex-wrap gap-1.5" aria-label={`Stack for ${b.name}`}>
                {b.stack.map((tech) => (
                  <li key={tech}>
                    <Badge variant="secondary" className="px-2 py-0.5 text-[11px] font-normal">
                      {tech}
                    </Badge>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2">
                {b.code ? (
                  <Button asChild size="sm" variant={b.demo ? "outline" : "default"} className="min-h-9">
                    <a href={b.code} target="_blank" rel="noopener noreferrer" data-pla={`build-code-${b.id}`}>
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      Code
                    </a>
                  </Button>
                ) : (
                  <span className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-dashed px-2.5 text-xs text-muted-foreground">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Private repo
                  </span>
                )}
                {b.demo && (
                  <Button asChild size="sm" className="min-h-9">
                    <a href={b.demo} target="_blank" rel="noopener noreferrer" data-pla={`build-demo-${b.id}`}>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      {b.privateRepo ? "Visit site" : "Live app"}
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
