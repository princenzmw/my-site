"use client";

import * as React from "react";
import { Sliders } from "lucide-react";
import { CountUp } from "@/components/site/count-up";
import credioRoc from "@/lib/credio-roc.json";

const TOTAL_TEST = credioRoc.n; // 30,000 held-out stratified split
const TEST_POSITIVES = credioRoc.positives; // 2,005 actual defaults (6.68%)
const TEST_NEGATIVES = TOTAL_TEST - TEST_POSITIVES; // 27,995 repaid

const MIN_T = credioRoc.table[0].t; // 0.02
const MAX_T = credioRoc.table[credioRoc.table.length - 1].t; // 0.80

const X0 = 32;
const Y0 = 155;
const PLOT_W = 173;
const PLOT_H = 135;

function toSvgCoords(fpr: number, tpr: number) {
  return {
    x: X0 + fpr * PLOT_W,
    y: Y0 - tpr * PLOT_H,
  };
}

const ROC_PATH_D = credioRoc.curve
  .map(([fpr, tpr], i) => {
    const { x, y } = toSvgCoords(fpr, tpr);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  })
  .join(" ");

const ROC_AREA_D = `${ROC_PATH_D} L${(X0 + PLOT_W).toFixed(1)},${Y0} L${X0},${Y0} Z`;

interface Scenario {
  id: string;
  name: string;
  threshold: number;
  tagline: string;
}

const SCENARIOS: readonly Scenario[] = [
  { id: "strict", name: "Strict", threshold: 0.1, tagline: "High Recall (69%)" },
  { id: "shipped", name: "Cost-Optimal", threshold: credioRoc.shippedThreshold, tagline: "Shipped 5:1 Cutoff" },
  { id: "conservative", name: "Selective", threshold: 0.3, tagline: "Low False Alarms" },
];

export function RocPanel() {
  const [threshold, setThreshold] = React.useState<number>(credioRoc.shippedThreshold);

  const row = React.useMemo(() => {
    let best = credioRoc.table[0];
    let bestDiff = Math.abs(best.t - threshold);
    for (const candidate of credioRoc.table) {
      const diff = Math.abs(candidate.t - threshold);
      if (diff < bestDiff) {
        best = candidate;
        bestDiff = diff;
      }
    }
    return best;
  }, [threshold]);

  const { tp, fp, fn, tn } = row;
  const fpr = fp / TEST_NEGATIVES;
  const tpr = tp / TEST_POSITIVES;
  const pt = toSvgCoords(fpr, tpr);

  const totalApproved = tn + fn;
  const approvalRate = ((totalApproved / TOTAL_TEST) * 100).toFixed(1);
  const precision = tp + fp > 0 ? ((tp / (tp + fp)) * 100).toFixed(1) : "0.0";
  const approvedDefaultRate = totalApproved > 0 ? ((fn / totalApproved) * 100).toFixed(2) : "0.00";
  const relativeCost = Math.round(credioRoc.costRatio * fn + fp);

  const handleChartClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickFpr = Math.max(0, Math.min(1, (((e.clientX - rect.left) / rect.width) * 220 - X0) / PLOT_W));
    let closest = credioRoc.table[0];
    let bestDist = Infinity;
    for (const candidate of credioRoc.table) {
      const dist = Math.abs(candidate.fp / TEST_NEGATIVES - clickFpr);
      if (dist < bestDist) {
        bestDist = dist;
        closest = candidate;
      }
    }
    setThreshold(closest.t);
  };

  return (
    <div className="w-full max-w-lg">
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xl shadow-primary/5">
        {/* window chrome */}
        <div className="flex items-center justify-between border-b bg-muted/50 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" aria-hidden="true" />
            <p className="ml-2 font-mono text-xs text-muted-foreground">
              credio · test_roc_curve.py
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
            30K Held-Out Split
          </span>
        </div>

        <div className="p-4 sm:p-5">
          {/* Readout scorecard metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border bg-muted/30 px-2.5 py-2 text-center">
              <p className="font-mono text-sm font-bold text-primary sm:text-base">
                <CountUp value={0.869} decimals={3} />
              </p>
              <p className="text-[10px] text-muted-foreground sm:text-xs">ROC-AUC</p>
            </div>
            <div className="rounded-lg border bg-muted/30 px-2.5 py-2 text-center">
              <p className="font-mono text-sm font-bold text-primary sm:text-base">
                <CountUp value={0.407} decimals={3} />
              </p>
              <p className="text-[10px] text-muted-foreground sm:text-xs">PR-AUC</p>
            </div>
            <div className="rounded-lg border bg-muted/30 px-2.5 py-2 text-center">
              <p className="font-mono text-sm font-bold text-primary sm:text-base">
                <CountUp value={30000} />
              </p>
              <p className="text-[10px] text-muted-foreground sm:text-xs">test borrowers</p>
            </div>
          </div>

          {/* Empirical ROC Chart */}
          <div className="relative mt-4">
            <svg
              viewBox="0 0 220 190"
              role="img"
              aria-label={`Empirical test-set ROC curve at threshold ${row.t.toFixed(2)}: Recall ${(tpr * 100).toFixed(1)} percent, False Positive Rate ${(fpr * 100).toFixed(1)} percent`}
              onClick={handleChartClick}
              className="w-full cursor-crosshair select-none"
            >
              <defs>
                <linearGradient id="roc-stroke-int" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="oklch(0.72 0.15 210)" />
                </linearGradient>
                <linearGradient id="roc-area-int" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[1, 2, 3].map((i) => (
                <line
                  key={`h${i}`}
                  x1={X0}
                  x2={X0 + PLOT_W}
                  y1={20 + i * 33.75}
                  y2={20 + i * 33.75}
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeOpacity="0.7"
                />
              ))}
              {[1, 2, 3].map((i) => (
                <line
                  key={`v${i}`}
                  y1="20"
                  y2={Y0}
                  x1={X0 + i * (PLOT_W / 4)}
                  x2={X0 + i * (PLOT_W / 4)}
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeOpacity="0.7"
                />
              ))}

              <line
                x1={X0}
                y1={Y0}
                x2={X0 + PLOT_W}
                y2="20"
                stroke="var(--muted-foreground)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                opacity="0.4"
              />

              <path className="roc-fill" d={ROC_AREA_D} fill="url(#roc-area-int)" />

              <path
                className="roc-line"
                d={ROC_PATH_D}
                fill="none"
                stroke="url(#roc-stroke-int)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <line
                x1={pt.x}
                y1={pt.y}
                x2={pt.x}
                y2={Y0}
                stroke="var(--primary)"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.85"
              />
              <line
                x1={X0}
                y1={pt.y}
                x2={pt.x}
                y2={pt.y}
                stroke="var(--primary)"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.85"
              />

              <circle
                cx={pt.x}
                cy={pt.y}
                r="7"
                className="fill-primary/20 animate-ping motion-reduce:hidden"
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                className="fill-background stroke-primary"
                strokeWidth="2.5"
              />

              <g transform={`translate(${Math.min(148, Math.max(36, pt.x - 28))}, ${Math.max(10, pt.y - 16)})`}>
                <rect
                  width="56"
                  height="14"
                  rx="3"
                  className="fill-card stroke-border"
                  strokeWidth="0.8"
                />
                <text
                  x="28"
                  y="10"
                  textAnchor="middle"
                  className="fill-foreground font-mono font-medium"
                  fontSize="7.5"
                >
                  T={row.t.toFixed(2)}
                </text>
              </g>

              <line x1={X0} y1="20" x2={X0} y2={Y0} stroke="var(--muted-foreground)" strokeWidth="1.2" opacity="0.8" />
              <line x1={X0} y1={Y0} x2={X0 + PLOT_W} y2={Y0} stroke="var(--muted-foreground)" strokeWidth="1.2" opacity="0.8" />
              <text x="118" y="174" textAnchor="middle" className="fill-muted-foreground font-mono text-[9px]" fontSize="9">
                False Positive Rate (FPR)
              </text>
              <text x="14" y="90" textAnchor="middle" fontSize="9" transform="rotate(-90 14 90)" className="fill-muted-foreground font-mono text-[9px]">
                True Positive Rate (TPR)
              </text>
            </svg>
          </div>

          {/* Interactive Threshold Scrubber */}
          <div className="mt-3 rounded-xl border bg-muted/20 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <Sliders className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Decision Threshold
              </span>
              <span className="font-mono font-bold text-primary">
                {(row.t * 100).toFixed(0)}% PD cutoff
              </span>
            </div>

            <div className="mt-2">
              <input
                type="range"
                min={MIN_T}
                max={MAX_T}
                step="0.01"
                value={row.t}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                aria-label="Decision probability threshold"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <div className="mt-1 flex justify-between text-[10px] font-mono text-muted-foreground">
                <span>0.02 (Strict)</span>
                <span>0.16 (Shipped)</span>
                <span>0.80 (Permissive)</span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              {SCENARIOS.map((s) => {
                const isActive = Math.abs(row.t - s.threshold) < 0.015;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setThreshold(s.threshold)}
                    className={`flex-1 rounded-md px-2 py-1 text-center text-[10px] font-medium transition-all ${
                      isActive
                        ? "border border-primary bg-primary/10 text-primary font-semibold shadow-xs"
                        : "border border-border/60 bg-card/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <div>{s.name}</div>
                    <div className="text-[9px] opacity-75">{s.tagline}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Exact Confusion Matrix from Held-Out Test Split */}
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
              <span>Test Split Confusion (n = 30,000)</span>
              <span className="font-mono text-[10px] text-primary">
                TPR {(tpr * 100).toFixed(1)}% · FPR {(fpr * 100).toFixed(1)}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>Approved ({approvalRate}%)</span>
                  <span>{totalApproved.toLocaleString()}</span>
                </div>
                <div className="mt-1.5 space-y-1 font-mono text-[10px] text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Good loans (TN):</span>
                    <span className="font-semibold text-foreground">{tn.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Missed defaults (FN):</span>
                    <span className="font-semibold text-red-600 dark:text-red-400">{fn.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                  <span>Declined ({(100 - parseFloat(approvalRate)).toFixed(1)}%)</span>
                  <span>{(tp + fp).toLocaleString()}</span>
                </div>
                <div className="mt-1.5 space-y-1 font-mono text-[10px] text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Defaults caught (TP):</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{tp.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>False alarms (FP):</span>
                    <span className="font-semibold text-foreground">{fp.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg border bg-muted/40 p-2 text-center">
              <div>
                <p className="text-[10px] text-muted-foreground">Default Catch (TPR)</p>
                <p className="font-mono text-xs font-bold text-foreground sm:text-sm">{(tpr * 100).toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Flag Precision</p>
                <p className="font-mono text-xs font-bold text-foreground sm:text-sm">{precision}%</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">5:1 Relative Cost</p>
                <p className="font-mono text-xs font-bold text-primary sm:text-sm" title="Approved default rate">
                  {relativeCost.toLocaleString()} ({approvedDefaultRate}% PD)
                </p>
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-center font-mono text-[10px] text-muted-foreground">
            Exact counts scored from shipped model.joblib on seed-42 test split (30,000 rows, 6.68% base rate).
          </p>
        </div>
      </div>
    </div>
  );
}
