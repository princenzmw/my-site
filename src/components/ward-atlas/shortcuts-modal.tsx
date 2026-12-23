"use client";

import { X } from "lucide-react";

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: ReadonlyArray<readonly [string, string]> = [
  ["/", "Focus search box"],
  ["1 - 4", "Switch metric (Pop, Density, Voters, Ratio)"],
  ["R", "Reset camera to active filter bounds"],
  ["A", "Toggle anomaly beacons"],
  ["B", "Toggle ward hairline borders"],
  ["G", "Toggle lat / lon graticule"],
  ["L", "Toggle light / dark theme"],
  ["Shift+Click", "Pin second ward to compare"],
  ["Esc", "Clear modal or ward selection"],
  ["?", "Show or hide this shortcuts guide"],
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="atlas-kbd-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-[420px] rounded-2xl border border-slate-900/15 bg-white/95 p-5 shadow-2xl dark:border-sky-300/35 dark:bg-[#070f1f]/95">
        <div className="mb-3 flex items-center justify-between">
          <h3 id="atlas-kbd-title" className="text-[15px] font-bold text-slate-900 dark:text-[#eaf2ff]">
            Keyboard shortcuts
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-900/12 text-slate-500 hover:text-slate-900 dark:border-sky-300/16 dark:text-[#9db2cf] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-3.5 gap-y-2 text-xs">
          {SHORTCUTS.map(([keys, desc]) => (
            <div key={keys} className="contents">
              <kbd className="rounded-md border border-slate-900/15 bg-slate-100 px-2 py-0.5 text-center font-mono text-[11px] text-sky-700 dark:border-sky-300/30 dark:bg-[#0e1c36] dark:text-cyan-400">
                {keys}
              </kbd>
              <span className="text-slate-600 dark:text-[#9db2cf]">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
