import { CheckCircle2, ExternalLink, GitPullRequest } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OpenSourcePR } from "@/lib/portfolio";

export function OpenSourceList({ items }: { items: OpenSourcePR[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2" aria-label="Upstream open-source pull requests">
      {items.map((pr) => {
        const merged = pr.status === "merged";
        return (
          <li key={pr.href}>
            <a
              href={pr.href}
              target="_blank"
              rel="noopener noreferrer"
              data-pla={`oss-${pr.repo.replace("/", "-")}-${pr.prNumber}`}
              className="lift group flex h-full flex-col rounded-xl border bg-card p-5 shadow-xs transition-shadow hover:shadow-md hover:shadow-primary/5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
                  <GitPullRequest className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {pr.repo} #{pr.prNumber}
                  </span>
                </div>
                {merged ? (
                  <Badge
                    variant="outline"
                    className="shrink-0 border-violet-600/40 bg-violet-500/10 text-violet-700 dark:text-violet-300"
                  >
                    <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                    Merged
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="shrink-0 border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  >
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    Open · CI Green
                  </Badge>
                )}
              </div>

              <h3 className="mt-2 text-sm font-bold leading-snug text-foreground group-hover:text-primary">
                {pr.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{pr.summary}</p>

              <div className="mt-auto flex items-center justify-between pt-3 font-mono text-[11px] text-muted-foreground">
                <span>{pr.checks}</span>
                <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-primary">
                  Inspect PR
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
