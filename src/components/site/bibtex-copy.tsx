"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BibtexCopy({ bibtex }: { bibtex: string }) {
  const [copied, setCopied] = React.useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-xl border bg-card p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Cite this working paper (BibTeX)</h3>
          <p className="text-xs text-muted-foreground">Copy for LaTeX, Zotero, or reference managers.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onCopy} className="min-h-9">
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Copied BibTeX
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy BibTeX
            </>
          )}
        </Button>
      </div>
      <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/50 p-3 font-mono text-xs leading-relaxed text-foreground/90">
        <code>{bibtex}</code>
      </pre>
    </div>
  );
}
