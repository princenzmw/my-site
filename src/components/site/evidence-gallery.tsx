"use client";

import * as React from "react";
import { Maximize2, X } from "lucide-react";
import type { ProjectGalleryItem } from "@/lib/portfolio";

export function EvidenceGallery({
  projectName,
  items,
}: {
  projectName: string;
  items: ProjectGalleryItem[];
}) {
  const [active, setActive] = React.useState<ProjectGalleryItem | null>(null);

  React.useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  if (items.length === 0) return null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <figure
            key={item.src}
            className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs"
          >
            <button
              type="button"
              onClick={() => setActive(item)}
              aria-label={`Inspect ${item.title} screenshot for ${projectName}`}
              className="relative aspect-[16/10] w-full overflow-hidden border-b bg-muted/40 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]"
              />
              {item.badge && (
                <span className="absolute left-2.5 top-2.5 rounded border bg-background/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground shadow-xs backdrop-blur-sm">
                  {item.badge}
                </span>
              )}
              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded border bg-background/90 px-2 py-1 font-mono text-[10px] font-medium text-muted-foreground opacity-90 shadow-xs transition-opacity group-hover:text-foreground">
                <Maximize2 className="h-3 w-3" aria-hidden="true" />
                Enlarge
              </span>
            </button>
            <figcaption className="flex-1 p-3.5">
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b px-4 py-3 sm:px-5">
              <div>
                <p className="text-sm font-semibold text-foreground">{active.title}</p>
                <p className="text-xs text-muted-foreground">{active.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-auto bg-muted/30 p-3 sm:p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.src}
                alt={active.alt}
                className="mx-auto max-h-[76vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
