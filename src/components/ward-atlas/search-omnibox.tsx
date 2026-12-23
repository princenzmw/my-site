"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { fmtCompact, getMetricValue, searchWards, type MetricKey, type WardFeature } from "@/lib/ward-atlas";

interface SearchOmniboxProps {
  features: readonly WardFeature[];
  metric: MetricKey;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSelect: (feat: WardFeature) => void;
}

export function SearchOmnibox({ features, metric, inputRef, onSelect }: SearchOmniboxProps) {
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const wrapRef = React.useRef<HTMLDivElement | null>(null);

  const matches = React.useMemo(() => searchWards(features, query, 12), [features, query]);

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const choose = (feat: WardFeature) => {
    setQuery(feat.wardLabel);
    setOpen(false);
    inputRef.current?.blur();
    onSelect(feat);
  };

  return (
    <div ref={wrapRef} className="relative w-full min-w-0 sm:w-[190px] xl:w-[228px]">
      <Search
        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-[#6d85a6]"
        aria-hidden
      />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIdx(0);
          setOpen(e.target.value.trim().length > 0);
        }}
        onFocus={() => {
          if (query.trim().length > 0) setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            inputRef.current?.blur();
            return;
          }
          if (e.key === "ArrowDown" && matches.length) {
            e.preventDefault();
            setActiveIdx((i) => (i + 1) % matches.length);
          } else if (e.key === "ArrowUp" && matches.length) {
            e.preventDefault();
            setActiveIdx((i) => (i - 1 + matches.length) % matches.length);
          } else if (e.key === "Enter" && matches[activeIdx]) {
            e.preventDefault();
            choose(matches[activeIdx]);
          }
        }}
        placeholder="Search ward, county, UID..."
        autoComplete="off"
        aria-label="Search ward, constituency, county, code, or DHIS2 UID"
        className="h-[34px] w-full rounded-[9px] border border-slate-900/12 bg-slate-100/80 pl-8 pr-8 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:placeholder:text-[#6d85a6] dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
      />
      <kbd
        aria-hidden
        className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-slate-900/12 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline dark:border-sky-300/16 dark:text-[#6d85a6]"
      >
        /
      </kbd>

      {open && (
        <div
          role="listbox"
          aria-label="Search matches"
          className="absolute left-0 right-[-36px] top-[calc(100%+6px)] z-[60] max-h-[320px] overflow-y-auto rounded-xl border border-slate-900/15 bg-white/95 p-1 shadow-2xl backdrop-blur-xl dark:border-sky-300/35 dark:bg-[#070f1f]/95"
        >
          {matches.length === 0 ? (
            <div className="px-2.5 py-2 text-xs text-slate-500 dark:text-[#6d85a6]">
              No matching wards, counties, or UIDs.
            </div>
          ) : (
            matches.map((f, idx) => {
              const v = getMetricValue(f, metric);
              return (
                <button
                  key={f.id}
                  type="button"
                  role="option"
                  aria-selected={idx === activeIdx}
                  onClick={() => choose(f)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    idx === activeIdx
                      ? "bg-sky-500/12 dark:bg-cyan-400/15"
                      : "hover:bg-slate-100 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-semibold text-slate-900 dark:text-[#eaf2ff]">
                      {f.wardLabel}
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-[#6d85a6]">
                      {f.countyLabel} | {f.constituency}
                      {f.uid ? ` | ${f.uid}` : ""}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-sky-700 dark:text-cyan-400">
                    {v === null ? "N/A" : fmtCompact(v)}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
