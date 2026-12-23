"use client";

import * as React from "react";
import { fmtCompact, type WardFeature } from "@/lib/ward-atlas";

interface ScatterPlotCanvasProps {
  allFeatures: readonly WardFeature[];
  filteredSet: ReadonlySet<number>;
  selectedId: number;
  scatterLog: boolean;
  isLight: boolean;
  onHoverId: (id: number) => void;
  onSelectWard: (id: number) => void;
}

interface PlottedPoint {
  feat: WardFeature;
  x: number;
  y: number;
}

export function ScatterPlotCanvas({
  allFeatures,
  filteredSet,
  selectedId,
  scatterLog,
  isLight,
  onHoverId,
  onSelectWard,
}: ScatterPlotCanvasProps) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const pointsRef = React.useRef<PlottedPoint[]>([]);
  const [hoverInfo, setHoverInfo] = React.useState<{ feat: WardFeature; x: number; y: number } | null>(
    null,
  );

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const cw = wrap.clientWidth || 280;
    const ch = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const pad = { l: 38, r: 12, t: 12, b: 26 };
    const pw = cw - pad.l - pad.r;
    const ph = ch - pad.t - pad.b;

    const valid = allFeatures.filter((f) => (f.pop ?? 0) > 0 && (f.voters ?? 0) > 0);
    const tx = (v: number) => (scatterLog ? Math.log10(Math.max(1000, v)) : v);
    const ty = (v: number) => (scatterLog ? Math.log10(Math.max(500, v)) : v);

    const xMin = scatterLog ? 3.2 : 0;
    const xMax = scatterLog ? 5.1 : Math.max(100000, ...valid.map((f) => f.pop ?? 0));
    const yMin = scatterLog ? 2.9 : 0;
    const yMax = scatterLog ? 4.85 : Math.max(60000, ...valid.map((f) => f.voters ?? 0));

    const px = (v: number) => pad.l + ((tx(v) - xMin) / (xMax - xMin)) * pw;
    const py = (v: number) => pad.t + ph - ((ty(v) - yMin) / (yMax - yMin)) * ph;

    ctx.strokeStyle = isLight ? "rgba(15,42,85,0.08)" : "rgba(148,163,184,0.12)";
    ctx.lineWidth = 1;
    for (let g = 0; g <= 3; g++) {
      const yy = pad.t + (ph * g) / 3;
      ctx.beginPath();
      ctx.moveTo(pad.l, yy);
      ctx.lineTo(cw - pad.r, yy);
      ctx.stroke();
    }

    const drawRef = (slope: number, color: string, label: string) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      const xs = scatterLog ? [2000, 120000] : [0, xMax];
      ctx.moveTo(px(xs[0]), py(xs[0] * slope));
      ctx.lineTo(px(xs[1]), py(xs[1] * slope));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "9px ui-monospace, Menlo, monospace";
      ctx.fillStyle = color;
      ctx.fillText(
        label,
        pad.l + 4,
        Math.max(pad.t + 10, Math.min(pad.t + ph - 6, py((scatterLog ? 9000 : xMax * 0.25) * slope) - 4)),
      );
      ctx.restore();
    };
    drawRef(1.0, "rgba(251,113,133,0.7)", "100%");
    drawRef(0.465, isLight ? "rgba(2,132,199,0.65)" : "rgba(34,211,238,0.6)", "46.5%");

    const plotted: PlottedPoint[] = [];
    for (let i = 0; i < valid.length; i++) {
      const f = valid[i];
      const x = px(f.pop ?? 0);
      const y = py(f.voters ?? 0);
      const inFilter = filteredSet.has(f.id);
      plotted.push({ feat: f, x, y });
      ctx.beginPath();
      ctx.arc(x, y, inFilter ? 2.5 : 1.7, 0, Math.PI * 2);
      if (!inFilter) {
        ctx.fillStyle = isLight ? "rgba(100,116,139,0.22)" : "rgba(100,116,139,0.24)";
      } else if (f.flag === "high_voter_ratio_gt100") {
        ctx.fillStyle = "#fb7185";
      } else if (f.flag === "low_voter_ratio_lt15") {
        ctx.fillStyle = "#fbbf24";
      } else {
        ctx.fillStyle = isLight ? "rgba(2,132,199,0.72)" : "rgba(34,211,238,0.68)";
      }
      ctx.fill();
    }
    pointsRef.current = plotted;

    if (selectedId >= 0) {
      const sf = allFeatures[selectedId];
      if (sf && (sf.pop ?? 0) > 0 && (sf.voters ?? 0) > 0) {
        ctx.beginPath();
        ctx.arc(px(sf.pop ?? 0), py(sf.voters ?? 0), 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = isLight ? "#0f172a" : "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    ctx.fillStyle = isLight ? "#475569" : "#7f97b8";
    ctx.font = "9.5px ui-monospace, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText("2019 KNBS Population", pad.l + pw / 2, ch - 6);
    ctx.textAlign = "left";
    ctx.fillText(scatterLog ? "2k" : "0", pad.l, ch - 14);
    ctx.textAlign = "right";
    ctx.fillText(scatterLog ? "120k" : fmtCompact(xMax), cw - pad.r, ch - 14);
    ctx.fillText(scatterLog ? "70k" : fmtCompact(yMax), pad.l - 4, pad.t + 8);
    ctx.fillText(scatterLog ? "800" : "0", pad.l - 4, pad.t + ph);
  }, [allFeatures, filteredSet, selectedId, scatterLog, isLight]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let best: WardFeature | null = null;
    let bestD = 144;
    const pts = pointsRef.current;
    for (let i = 0; i < pts.length; i++) {
      const dx = pts[i].x - mx;
      const dy = pts[i].y - my;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = pts[i].feat;
      }
    }
    onHoverId(best ? best.id : -1);
    setHoverInfo(best ? { feat: best, x: mx, y: my } : null);
  };

  return (
    <div
      ref={wrapRef}
      className="relative overflow-hidden rounded-xl border border-slate-900/12 bg-slate-100/80 dark:border-sky-300/16 dark:bg-[#0e1c36]/55"
    >
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          onHoverId(-1);
          setHoverInfo(null);
        }}
        onClick={() => {
          if (hoverInfo) onSelectWard(hoverInfo.feat.id);
        }}
        aria-label="2019 Population vs 2022 IEBC Voters scatter plot"
        className="block h-[220px] w-full cursor-crosshair"
      />
      {hoverInfo && (
        <div
          style={{
            left: Math.min(168, Math.max(8, hoverInfo.x + 10)),
            top: Math.max(8, hoverInfo.y - 42),
          }}
          className="pointer-events-none absolute rounded-lg border border-slate-900/15 bg-white/95 px-2 py-1 text-[10.5px] shadow-md dark:border-sky-300/30 dark:bg-[#070f1f]/95"
        >
          <div className="font-semibold text-slate-900 dark:text-[#eaf2ff]">
            {hoverInfo.feat.wardLabel}
          </div>
          <div className="font-mono text-[10px] text-sky-700 dark:text-cyan-400">
            {fmtCompact(hoverInfo.feat.pop)} pop | {fmtCompact(hoverInfo.feat.voters)} voters
          </div>
        </div>
      )}
    </div>
  );
}
