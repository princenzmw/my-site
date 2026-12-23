import { COUNTY_DISPLAY_MAP, RAMPS } from "./constants";
import type { RampKey } from "./types";

export function fmt(n: number | null | undefined, dec = 0): string {
  if (n === null || n === undefined || !Number.isFinite(Number(n))) return "N/A";
  return Number(n).toLocaleString(undefined, {
    maximumFractionDigits: dec,
    minimumFractionDigits: dec,
  });
}

export function fmtCompact(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(Number(n))) return "N/A";
  const a = Math.abs(n);
  if (a >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(a >= 1e4 ? 0 : 1)}k`;
  return Math.round(n).toString();
}

export function titleCase(str: string | null | undefined): string {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/(^|[\s\-/'(])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

export function normalizeCounty(raw: string | null | undefined): string {
  const s = String(raw || "Unknown").trim();
  return COUNTY_DISPLAY_MAP[s.toLowerCase()] ?? titleCase(s);
}

export function normalizeWard(raw: string | null | undefined): string {
  return titleCase(String(raw || "Unnamed Ward").trim().replace(/\s+/g, " "));
}

export function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function hexToRgb(hex: string): readonly [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export function sampleRamp(rampKey: RampKey, t: number): string {
  const arr = RAMPS[rampKey].colors;
  const clamped = Math.max(0, Math.min(1, t)) * (arr.length - 1);
  const idx = Math.min(arr.length - 2, Math.floor(clamped));
  const frac = clamped - idx;
  const c1 = hexToRgb(arr[idx]);
  const c2 = hexToRgb(arr[idx + 1]);
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * frac);
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * frac);
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * frac);
  return `rgb(${r},${g},${b})`;
}

export function slugifyFilename(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "kenya";
}
