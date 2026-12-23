"use client";

import * as React from "react";
import {
  buildFeaturePaths,
  invMercX,
  invMercY,
  mercX,
  mercY,
  METRICS,
  FLAG_META,
  pickWardAt,
  getMetricValue,
  fmt,
  WORLD_SCALE,
  type AtlasDataset,
  type CameraState,
  type ColorResult,
  type LayerToggles,
  type MetricKey,
  type ViewportInsets,
  type WardFeature,
} from "@/lib/ward-atlas";

const DEG2RAD = Math.PI / 180;

export interface MapTelemetry {
  coordText: string;
  scalePx: number;
  scaleLabel: string;
  zoomText: string;
}

export interface WardMapCanvasHandle {
  exportPng: (title: string) => void;
}

interface WardMapCanvasProps {
  dataset: AtlasDataset | null;
  filtered: readonly WardFeature[];
  filteredSet: ReadonlySet<number>;
  colorResult: ColorResult | null;
  metric: MetricKey;
  county: string;
  layers: LayerToggles;
  isLight: boolean;
  reducedMotion: boolean;
  selectedId: number;
  compareId: number;
  hoveredId: number;
  scatterHoverId: number;
  hoveredBin: number;
  scaleMode: string;
  cameraTarget: { cam: CameraState; duration: number; nonce: number } | null;
  baseScale: number;
  getInsets: () => ViewportInsets;
  onHoverChange: (id: number) => void;
  onSelectWard: (id: number, shiftKey: boolean, fly: boolean) => void;
  onTelemetry: (t: MapTelemetry) => void;
  onZoomRequest: (zoomFn: (factor: number) => void) => void;
}

export const WardMapCanvas = React.forwardRef<WardMapCanvasHandle, WardMapCanvasProps>(
  function WardMapCanvas(
    {
      dataset,
      filtered,
      filteredSet,
      colorResult,
      metric,
      county,
      layers,
      isLight,
      reducedMotion,
      selectedId,
      compareId,
      hoveredId,
      scatterHoverId,
      hoveredBin,
      scaleMode,
      cameraTarget,
      baseScale,
      getInsets,
      onHoverChange,
      onSelectWard,
      onTelemetry,
      onZoomRequest,
    },
    ref,
  ) {
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const mapLayerRef = React.useRef<HTMLCanvasElement | null>(null);
    const silLayerRef = React.useRef<HTMLCanvasElement | null>(null);
    const pathsRef = React.useRef<Path2D[]>([]);

    const camRef = React.useRef<CameraState>({ x: 3790, y: 40, s: 0.72 });
    const animRef = React.useRef<{
      from: CameraState;
      to: CameraState;
      start: number;
      dur: number;
    } | null>(null);
    const velRef = React.useRef({ x: 0, y: 0 });
    const ptrRef = React.useRef({
      down: false,
      dragged: false,
      sx: 0,
      sy: 0,
      lx: 0,
      ly: 0,
      cx: 0,
      cy: 0,
    });
    const sizeRef = React.useRef({ w: 1280, h: 720, dpr: 1 });
    const dirtyRef = React.useRef(true);
    const lastTelemetryRef = React.useRef(0);

    const [dragging, setDragging] = React.useState(false);
    const [tooltip, setTooltip] = React.useState<{
      feat: WardFeature;
      x: number;
      y: number;
    } | null>(null);

    // Keep fresh references for rAF loop without restarting it
    const stateRef = React.useRef({
      dataset,
      filtered,
      filteredSet,
      colorResult,
      county,
      layers,
      isLight,
      reducedMotion,
      selectedId,
      compareId,
      hoveredId,
      scatterHoverId,
      hoveredBin,
      scaleMode,
      baseScale,
      getInsets,
      onTelemetry,
    });
    stateRef.current = {
      dataset,
      filtered,
      filteredSet,
      colorResult,
      county,
      layers,
      isLight,
      reducedMotion,
      selectedId,
      compareId,
      hoveredId,
      scatterHoverId,
      hoveredBin,
      scaleMode,
      baseScale,
      getInsets,
      onTelemetry,
    };

    // Build Path2D cache once per loaded dataset
    React.useEffect(() => {
      if (!dataset) {
        pathsRef.current = [];
        return;
      }
      pathsRef.current = buildFeaturePaths(dataset.features);
      dirtyRef.current = true;
    }, [dataset]);

    // Mark dirty on visual prop changes
    React.useEffect(() => {
      dirtyRef.current = true;
    }, [
      filtered,
      colorResult,
      county,
      layers,
      isLight,
      selectedId,
      compareId,
      hoveredId,
      scatterHoverId,
      hoveredBin,
      scaleMode,
    ]);

    const emitTelemetry = React.useCallback((sx?: number, sy?: number, force = false) => {
      const now = performance.now();
      if (!force && now - lastTelemetryRef.current < 40) return;
      lastTelemetryRef.current = now;
      const { w, h } = sizeRef.current;
      const cam = camRef.current;
      const px = sx ?? w / 2;
      const py = sy ?? h / 2;
      const wx = (px - w / 2) / cam.s + cam.x;
      const wy = -((py - h / 2) / cam.s) + cam.y;
      const lon = invMercX(wx);
      const lat = invMercY(wy);
      const centerLat = invMercY(cam.y);
      const kmPerPx = (111.3195 * Math.cos(centerLat * DEG2RAD)) / (cam.s * WORLD_SCALE);
      const targetKm = kmPerPx * 72;
      const steps = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
      let chosen = steps[steps.length - 1];
      for (const st of steps) {
        if (st >= targetKm * 0.65) {
          chosen = st;
          break;
        }
      }
      const scalePx = Math.max(28, Math.min(110, chosen / kmPerPx));
      stateRef.current.onTelemetry({
        coordText: `${Math.abs(lat).toFixed(4)}${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(4)}${lon >= 0 ? "E" : "W"}`,
        scalePx: Math.round(scalePx),
        scaleLabel: chosen < 1 ? `${Math.round(chosen * 1000)} m` : `${chosen} km`,
        zoomText: `${(cam.s / Math.max(0.05, stateRef.current.baseScale)).toFixed(1)}x`,
      });
    }, []);

    // Handle camera fly-to requests
    React.useEffect(() => {
      if (!cameraTarget) return;
      if (reducedMotion || cameraTarget.duration <= 0) {
        camRef.current = { ...cameraTarget.cam };
        animRef.current = null;
        velRef.current = { x: 0, y: 0 };
        dirtyRef.current = true;
        emitTelemetry(undefined, undefined, true);
        return;
      }
      animRef.current = {
        from: { ...camRef.current },
        to: { ...cameraTarget.cam },
        start: performance.now(),
        dur: cameraTarget.duration,
      };
      velRef.current = { x: 0, y: 0 };
      dirtyRef.current = true;
    }, [cameraTarget, reducedMotion, emitTelemetry]);

    // Expose centered zoom button callback
    React.useEffect(() => {
      onZoomRequest((factor: number) => {
        const targetS = Math.max(0.12, Math.min(60, camRef.current.s * factor));
        const nextCam = { x: camRef.current.x, y: camRef.current.y, s: targetS };
        if (stateRef.current.reducedMotion) {
          camRef.current = nextCam;
          dirtyRef.current = true;
          emitTelemetry(undefined, undefined, true);
        } else {
          animRef.current = {
            from: { ...camRef.current },
            to: nextCam,
            start: performance.now(),
            dur: 240,
          };
          dirtyRef.current = true;
        }
      });
    }, [onZoomRequest, emitTelemetry]);

    // Expose PNG export handle
    React.useImperativeHandle(
      ref,
      () => ({
        exportPng: (title: string) => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const { w, h, dpr } = sizeRef.current;
          const out = document.createElement("canvas");
          out.width = canvas.width;
          out.height = canvas.height;
          const octx = out.getContext("2d");
          if (!octx) return;
          octx.fillStyle = stateRef.current.isLight ? "#eef3f9" : "#040914";
          octx.fillRect(0, 0, out.width, out.height);
          octx.drawImage(canvas, 0, 0);
          octx.scale(dpr, dpr);
          octx.font = '600 13px "Geist", system-ui, sans-serif';
          octx.fillStyle = stateRef.current.isLight ? "#0f1b33" : "#eaf2ff";
          octx.fillText(title, 20, h - 28);
          octx.font = "11px ui-monospace, Menlo, Consolas, monospace";
          octx.fillStyle = stateRef.current.isLight ? "#475569" : "#7f97b8";
          octx.fillText(
            "nzamuwe.com/kenya-wards | KNBS 2019 + IEBC 2022 + WorldPop 2020 (CC BY 4.0)",
            20,
            h - 12,
          );
          out.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `kenya_wards_${METRICS[metric].urlKey}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
          }, "image/png");
        },
      }),
      [metric],
    );

    const zoomAt = React.useCallback(
      (sx: number, sy: number, factor: number) => {
        animRef.current = null;
        const { w, h } = sizeRef.current;
        const cam = camRef.current;
        const oldS = cam.s;
        const newS = Math.max(0.12, Math.min(60, oldS * factor));
        const wx = (sx - w / 2) / oldS + cam.x;
        const wy = -((sy - h / 2) / oldS) + cam.y;
        camRef.current = {
          s: newS,
          x: wx - (sx - w / 2) / newS,
          y: wy + (sy - h / 2) / newS,
        };
        dirtyRef.current = true;
        emitTelemetry(sx, sy);
      },
      [emitTelemetry],
    );

    // Main resize + rAF render engine
    React.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (!mapLayerRef.current) mapLayerRef.current = document.createElement("canvas");
      if (!silLayerRef.current) silLayerRef.current = document.createElement("canvas");
      const mapLayer = mapLayerRef.current;
      const silLayer = silLayerRef.current;
      const mlCtx = mapLayer.getContext("2d");
      const silCtx = silLayer.getContext("2d");
      if (!mlCtx || !silCtx) return;

      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        sizeRef.current = { w, h, dpr };
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        mapLayer.width = canvas.width;
        mapLayer.height = canvas.height;
        silLayer.width = canvas.width;
        silLayer.height = canvas.height;
        dirtyRef.current = true;
      };
      resize();
      window.addEventListener("resize", resize);

      const drawGraticule = (targetCtx: CanvasRenderingContext2D) => {
        const st = stateRef.current;
        if (!st.layers.grid) return;
        const { w, h } = sizeRef.current;
        const cam = camRef.current;
        const minLon = invMercX(-w / 2 / cam.s + cam.x);
        const maxLon = invMercX(w / 2 / cam.s + cam.x);
        const minLat = invMercY(-h / 2 / cam.s + cam.y);
        const maxLat = invMercY(h / 2 / cam.s + cam.y);
        const span = Math.max(maxLon - minLon, maxLat - minLat);
        let step = 2;
        if (span < 0.35) step = 0.05;
        else if (span < 0.8) step = 0.1;
        else if (span < 1.8) step = 0.25;
        else if (span < 4) step = 0.5;
        else if (span < 9) step = 1;

        targetCtx.save();
        targetCtx.strokeStyle = st.isLight
          ? "rgba(15, 42, 85, 0.08)"
          : "rgba(105, 175, 255, 0.07)";
        targetCtx.lineWidth = 1;
        targetCtx.font = "10px ui-monospace, Menlo, Consolas, monospace";
        targetCtx.fillStyle = st.isLight
          ? "rgba(15, 42, 85, 0.44)"
          : "rgba(125, 165, 215, 0.42)";

        const startLon = Math.floor(minLon / step) * step;
        for (let lon = startLon; lon <= maxLon + step; lon += step) {
          const sx = (mercX(lon) - cam.x) * cam.s + w / 2;
          if (sx < -2 || sx > w + 2) continue;
          targetCtx.beginPath();
          targetCtx.moveTo(sx, 0);
          targetCtx.lineTo(sx, h);
          targetCtx.stroke();
          if (sx > 60 && sx < w - 80) {
            targetCtx.fillText(
              `${Math.abs(lon).toFixed(step < 0.5 ? 2 : 1)}${lon >= 0 ? "E" : "W"}`,
              sx + 4,
              h - (w <= 880 ? 112 : 60),
            );
          }
        }

        const insets = st.getInsets();
        const startLat = Math.floor(minLat / step) * step;
        for (let lat = startLat; lat <= maxLat + step; lat += step) {
          const sy = -(mercY(lat) - cam.y) * cam.s + h / 2;
          if (sy < -2 || sy > h + 2) continue;
          targetCtx.beginPath();
          targetCtx.moveTo(0, sy);
          targetCtx.lineTo(w, sy);
          targetCtx.stroke();
          if (Math.abs(lat) < 1e-6) {
            targetCtx.save();
            targetCtx.strokeStyle = st.isLight
              ? "rgba(2, 132, 199, 0.24)"
              : "rgba(34, 211, 238, 0.24)";
            targetCtx.setLineDash([5, 6]);
            targetCtx.beginPath();
            targetCtx.moveTo(0, sy);
            targetCtx.lineTo(w, sy);
            targetCtx.stroke();
            targetCtx.restore();
          }
          if (sy > 84 && sy < h - 90) {
            const lbl =
              Math.abs(lat) < 1e-6
                ? "0.0 EQ"
                : `${Math.abs(lat).toFixed(step < 0.5 ? 2 : 1)}${lat > 0 ? "N" : "S"}`;
            targetCtx.fillText(lbl, w <= 880 ? 12 : Math.max(12, insets.left - 8), sy - 4);
          }
        }
        targetCtx.restore();
      };

      const drawLabels = (targetCtx: CanvasRenderingContext2D) => {
        const st = stateRef.current;
        if (!st.layers.labels || !st.dataset) return;
        const { w, h } = sizeRef.current;
        const cam = camRef.current;
        const ins = st.getInsets();
        const minSX = ins.left + 14;
        const maxSX = w - ins.right - 14;
        const minSY = ins.top;
        const maxSY = h - ins.bottom;
        const placed: Array<[number, number, number, number]> = [];

        const collides = (x: number, y: number, bw: number, bh: number) => {
          for (let i = 0; i < placed.length; i++) {
            const p = placed[i];
            if (
              Math.abs(x - p[0]) < (bw + p[2]) / 2 + 8 &&
              Math.abs(y - p[1]) < (bh + p[3]) / 2 + 6
            ) {
              return true;
            }
          }
          return false;
        };

        targetCtx.save();
        targetCtx.textAlign = "center";
        targetCtx.textBaseline = "middle";

        if (cam.s >= 4.2) {
          const sorted = st.filtered.slice().sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0));
          targetCtx.font = '600 10.5px "Geist", system-ui, sans-serif';
          for (let i = 0; i < sorted.length && placed.length < 48; i++) {
            const f = sorted[i];
            const sx = (f.centroid[0] - cam.x) * cam.s + w / 2;
            const sy = -(f.centroid[1] - cam.y) * cam.s + h / 2;
            const tw = targetCtx.measureText(f.wardLabel).width;
            if (sx - tw / 2 < minSX || sx + tw / 2 > maxSX || sy < minSY || sy > maxSY) continue;
            if (collides(sx, sy, tw, 13)) continue;
            placed.push([sx, sy, tw, 13]);
            targetCtx.lineWidth = 3;
            targetCtx.strokeStyle = st.isLight
              ? "rgba(255,255,255,0.88)"
              : "rgba(4,9,20,0.86)";
            targetCtx.strokeText(f.wardLabel, sx, sy);
            targetCtx.fillStyle = st.isLight ? "#0f172a" : "#eaf2ff";
            targetCtx.fillText(f.wardLabel, sx, sy);
          }
        } else {
          const byPop = st.dataset.counties.slice().sort((a, b) => b.pop - a.pop);
          targetCtx.font = `600 ${cam.s > 1.4 ? 11.5 : 10.5}px "Geist", system-ui, sans-serif`;
          for (let i = 0; i < byPop.length; i++) {
            const c = byPop[i];
            if (st.county !== "ALL" && c.label !== st.county) continue;
            const sx = (c.cx - cam.x) * cam.s + w / 2;
            const sy = -(c.cy - cam.y) * cam.s + h / 2;
            const tw = targetCtx.measureText(c.label).width;
            if (sx - tw / 2 < minSX || sx + tw / 2 > maxSX || sy < minSY || sy > maxSY) continue;
            if (collides(sx, sy, tw, 14)) continue;
            placed.push([sx, sy, tw, 14]);
            targetCtx.lineWidth = 3.2;
            targetCtx.strokeStyle = st.isLight
              ? "rgba(255,255,255,0.86)"
              : "rgba(4,9,20,0.82)";
            targetCtx.strokeText(c.label, sx, sy);
            targetCtx.fillStyle = st.isLight
              ? "rgba(15,27,51,0.88)"
              : "rgba(232,241,255,0.88)";
            targetCtx.fillText(c.label, sx, sy);
          }
        }
        targetCtx.restore();
      };

      const rebuildMapLayer = () => {
        const st = stateRef.current;
        const { w, h, dpr } = sizeRef.current;
        const cam = camRef.current;
        const paths = pathsRef.current;

        mlCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mlCtx.clearRect(0, 0, w, h);
        drawGraticule(mlCtx);

        if (!st.dataset || !st.colorResult || paths.length === 0) return;

        const tx = w / 2 - cam.x * cam.s;
        const ty = h / 2 + cam.y * cam.s;

        // Single-pass outer national silhouette glow via offscreen mask
        if (st.layers.glow) {
          silCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          silCtx.clearRect(0, 0, w, h);
          silCtx.setTransform(dpr * cam.s, 0, 0, -dpr * cam.s, dpr * tx, dpr * ty);
          silCtx.fillStyle = st.isLight ? "#dbe7f6" : "#061124";
          for (let i = 0; i < paths.length; i++) {
            silCtx.fill(paths[i], "evenodd");
          }
          mlCtx.save();
          mlCtx.setTransform(1, 0, 0, 1, 0, 0);
          mlCtx.shadowColor = st.isLight
            ? "rgba(2, 132, 199, 0.30)"
            : "rgba(34, 211, 238, 0.48)";
          mlCtx.shadowBlur = st.isLight ? 24 : 36;
          mlCtx.drawImage(silLayer, 0, 0);
          mlCtx.restore();
        }

        mlCtx.save();
        mlCtx.setTransform(dpr * cam.s, 0, 0, -dpr * cam.s, dpr * tx, dpr * ty);

        // Dimmed context polygons when filtered
        const isFiltering = st.filtered.length < st.dataset.features.length;
        if (isFiltering) {
          mlCtx.fillStyle = st.isLight
            ? "rgba(180, 198, 220, 0.36)"
            : "rgba(19, 36, 64, 0.46)";
          for (let i = 0; i < paths.length; i++) {
            if (!st.filteredSet.has(i)) mlCtx.fill(paths[i], "evenodd");
          }
        }

        // Active choropleth fills
        const hasBinSpotlight = st.hoveredBin !== -1 && st.scaleMode !== "log";
        const { colors, bins } = st.colorResult;
        for (let i = 0; i < st.filtered.length; i++) {
          const f = st.filtered[i];
          mlCtx.globalAlpha = hasBinSpotlight && bins[f.id] !== st.hoveredBin ? 0.16 : 0.94;
          mlCtx.fillStyle = colors[f.id];
          mlCtx.fill(paths[f.id], "evenodd");
        }
        mlCtx.globalAlpha = 1;

        // Crisp hairline ward borders
        if (st.layers.borders) {
          mlCtx.strokeStyle = st.isLight
            ? "rgba(255, 255, 255, 0.55)"
            : "rgba(4, 9, 20, 0.62)";
          mlCtx.lineWidth = (cam.s > 2.2 ? 0.95 : 0.52) / cam.s;
          for (let i = 0; i < st.filtered.length; i++) {
            mlCtx.stroke(paths[st.filtered[i].id]);
          }
        }

        const drawHighlight = (
          id: number,
          stroke: string,
          fillAlpha: number,
          lw: number,
          glowColor: string,
        ) => {
          if (id < 0 || id >= paths.length) return;
          mlCtx.save();
          mlCtx.shadowColor = glowColor;
          mlCtx.shadowBlur = 16;
          if (fillAlpha > 0) {
            mlCtx.fillStyle = stroke;
            mlCtx.globalAlpha = fillAlpha;
            mlCtx.fill(paths[id], "evenodd");
            mlCtx.globalAlpha = 1;
          }
          mlCtx.strokeStyle = stroke;
          mlCtx.lineWidth = lw / cam.s;
          mlCtx.stroke(paths[id]);
          mlCtx.restore();
        };

        drawHighlight(st.compareId, "#fbbf24", 0.18, 2.4, "rgba(251, 191, 36, 0.7)");
        drawHighlight(
          st.selectedId,
          st.isLight ? "#0f172a" : "#ffffff",
          0.14,
          2.8,
          st.isLight ? "rgba(2,132,199,0.5)" : "rgba(34, 211, 238, 0.95)",
        );
        const hId = st.scatterHoverId !== -1 ? st.scatterHoverId : st.hoveredId;
        if (hId !== st.selectedId) {
          drawHighlight(
            hId,
            st.isLight ? "#0284c7" : "#22d3ee",
            0.16,
            2.2,
            "rgba(34, 211, 238, 0.8)",
          );
        }
        mlCtx.restore();

        mlCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawLabels(mlCtx);

        if (st.selectedId >= 0 && st.dataset.features[st.selectedId]) {
          const f = st.dataset.features[st.selectedId];
          const sx = (f.centroid[0] - cam.x) * cam.s + w / 2;
          const sy = -(f.centroid[1] - cam.y) * cam.s + h / 2;
          mlCtx.save();
          mlCtx.strokeStyle = st.isLight ? "#0284c7" : "#22d3ee";
          mlCtx.lineWidth = 1.5;
          mlCtx.beginPath();
          mlCtx.arc(sx, sy, 9, 0, Math.PI * 2);
          mlCtx.stroke();
          mlCtx.fillStyle = st.isLight ? "#0f172a" : "#ffffff";
          mlCtx.beginPath();
          mlCtx.arc(sx, sy, 2.5, 0, Math.PI * 2);
          mlCtx.fill();
          mlCtx.restore();
        }
      };

      const renderFrame = (now: number) => {
        const st = stateRef.current;
        const { w, h, dpr } = sizeRef.current;
        const cam = camRef.current;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(mapLayer, 0, 0);

        if (!st.dataset || !st.layers.anomalies) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const pulse = st.reducedMotion ? 0.5 : (Math.sin(now * 0.0038) + 1) / 2;
        const pool = st.filtered.length ? st.filtered : st.dataset.features;
        for (let i = 0; i < pool.length; i++) {
          const f = pool[i];
          if (f.flag === "ok") continue;
          const sx = (f.centroid[0] - cam.x) * cam.s + w / 2;
          const sy = -(f.centroid[1] - cam.y) * cam.s + h / 2;
          if (sx < -24 || sx > w + 24 || sy < -24 || sy > h + 24) continue;
          const col =
            f.flag === "high_voter_ratio_gt100"
              ? "#fb7185"
              : f.flag === "worldpop_zero_footprint_border"
                ? "#a78bfa"
                : "#fbbf24";
          ctx.beginPath();
          ctx.arc(sx, sy, 5 + pulse * 7, 0, Math.PI * 2);
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.25 + (1 - pulse) * 0.45;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.7, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };

      let rafId = 0;
      const tick = (now: number) => {
        if (animRef.current) {
          const a = animRef.current;
          const t = Math.min(1, (now - a.start) / a.dur);
          const e = 1 - Math.pow(1 - t, 3);
          camRef.current = {
            x: a.from.x + (a.to.x - a.from.x) * e,
            y: a.from.y + (a.to.y - a.from.y) * e,
            s: Math.exp(Math.log(a.from.s) + (Math.log(a.to.s) - Math.log(a.from.s)) * e),
          };
          dirtyRef.current = true;
          emitTelemetry(ptrRef.current.cx || undefined, ptrRef.current.cy || undefined);
          if (t >= 1) animRef.current = null;
        } else if (
          !ptrRef.current.down &&
          (Math.abs(velRef.current.x) > 0.08 || Math.abs(velRef.current.y) > 0.08)
        ) {
          const cam = camRef.current;
          camRef.current = {
            ...cam,
            x: cam.x - velRef.current.x / cam.s,
            y: cam.y + velRef.current.y / cam.s,
          };
          velRef.current.x *= 0.88;
          velRef.current.y *= 0.88;
          dirtyRef.current = true;
          emitTelemetry();
        }

        const st = stateRef.current;
        if (dirtyRef.current) {
          rebuildMapLayer();
          renderFrame(now);
          dirtyRef.current = false;
        } else if (st.layers.anomalies && !st.reducedMotion && st.dataset) {
          renderFrame(now);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
      };
    }, [emitTelemetry]);

    // Attach wheel handler as non-passive to prevent page scroll/zoom
    React.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        zoomAt(e.clientX, e.clientY, Math.pow(1.00145, -e.deltaY));
      };
      canvas.addEventListener("wheel", onWheel, { passive: false });
      return () => canvas.removeEventListener("wheel", onWheel);
    }, [zoomAt]);

    // Pointer & multi-touch pinch tracking
    const activePointersRef = React.useRef(new Map<number, { x: number; y: number }>());
    const lastPinchRef = React.useRef<number | null>(null);

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointersRef.current.size === 1) {
        ptrRef.current = {
          down: true,
          dragged: false,
          sx: e.clientX,
          sy: e.clientY,
          lx: e.clientX,
          ly: e.clientY,
          cx: e.clientX,
          cy: e.clientY,
        };
        velRef.current = { x: 0, y: 0 };
        animRef.current = null;
        setDragging(true);
      } else if (activePointersRef.current.size === 2) {
        const pts = Array.from(activePointersRef.current.values());
        lastPinchRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      ptrRef.current.cx = e.clientX;
      ptrRef.current.cy = e.clientY;
      if (activePointersRef.current.has(e.pointerId)) {
        activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointersRef.current.size === 2) {
        const pts = Array.from(activePointersRef.current.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchRef.current && d > 0) {
          zoomAt((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2, d / lastPinchRef.current);
        }
        lastPinchRef.current = d;
        return;
      }

      if (ptrRef.current.down) {
        const dx = e.clientX - ptrRef.current.lx;
        const dy = e.clientY - ptrRef.current.ly;
        if (Math.hypot(e.clientX - ptrRef.current.sx, e.clientY - ptrRef.current.sy) > 4) {
          ptrRef.current.dragged = true;
        }
        const cam = camRef.current;
        camRef.current = {
          ...cam,
          x: cam.x - dx / cam.s,
          y: cam.y + dy / cam.s,
        };
        velRef.current = { x: dx * 0.6, y: dy * 0.6 };
        ptrRef.current.lx = e.clientX;
        ptrRef.current.ly = e.clientY;
        setTooltip(null);
        dirtyRef.current = true;
        emitTelemetry(e.clientX, e.clientY);
        return;
      }

      emitTelemetry(e.clientX, e.clientY);
      if (!dataset) return;
      const { w, h } = sizeRef.current;
      const hit = pickWardAt(dataset.features, filtered, camRef.current, w, h, e.clientX, e.clientY);
      if (hit !== hoveredId) onHoverChange(hit);
      if (hit >= 0) setTooltip({ feat: dataset.features[hit], x: e.clientX, y: e.clientY });
      else setTooltip(null);
    };

    const finishPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const wasSingle = activePointersRef.current.size === 1;
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) lastPinchRef.current = null;
      if (!wasSingle || !ptrRef.current.down) return;
      ptrRef.current.down = false;
      setDragging(false);

      if (!ptrRef.current.dragged && dataset) {
        const { w, h } = sizeRef.current;
        const hit = pickWardAt(
          dataset.features,
          filtered,
          camRef.current,
          w,
          h,
          e.clientX,
          e.clientY,
        );
        if (hit >= 0) onSelectWard(hit, e.shiftKey, false);
      }
    };

    const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (!dataset) return;
      const { w, h } = sizeRef.current;
      const hit = pickWardAt(dataset.features, filtered, camRef.current, w, h, e.clientX, e.clientY);
      if (hit >= 0) onSelectWard(hit, false, true);
      else zoomAt(e.clientX, e.clientY, 1.9);
    };

    const activeMetric = METRICS[metric];
    const tooltipLeft = tooltip ? Math.min(sizeRef.current.w - 256, Math.max(12, tooltip.x + 16)) : 0;
    const tooltipTop = tooltip ? Math.min(sizeRef.current.h - 108, Math.max(66, tooltip.y - 96)) : 0;

    return (
      <>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointer}
          onPointerCancel={finishPointer}
          onPointerLeave={() => {
            onHoverChange(-1);
            setTooltip(null);
          }}
          onDoubleClick={handleDoubleClick}
          aria-label="Interactive map of Kenya's 1,450 County Assembly Wards across 47 counties"
          className={`absolute inset-0 block h-full w-full touch-none ${
            dragging ? "cursor-grabbing" : hoveredId >= 0 ? "cursor-pointer" : "cursor-grab"
          }`}
        />

        {tooltip && (
          <div
            role="tooltip"
            style={{ left: tooltipLeft, top: tooltipTop }}
            className="pointer-events-none fixed z-50 min-w-[196px] max-w-[248px] rounded-xl border border-slate-900/20 bg-white/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-xl dark:border-sky-300/35 dark:bg-[#070f1f]/95"
          >
            <div className="text-[13px] font-bold leading-tight text-slate-900 dark:text-[#eaf2ff]">
              {tooltip.feat.wardLabel}
            </div>
            <div className="mt-0.5 text-[10.5px] text-slate-500 dark:text-[#7f97b8]">
              {tooltip.feat.countyLabel} County | {tooltip.feat.constituency}
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-[10.5px] text-slate-600 dark:text-[#9db2cf]">
                {activeMetric.short}
              </span>
              <strong className="font-mono text-[12.5px] text-sky-700 dark:text-cyan-400">
                {getMetricValue(tooltip.feat, metric) === null
                  ? "N/A"
                  : `${fmt(getMetricValue(tooltip.feat, metric), activeMetric.dec)} ${activeMetric.unit}`}
              </strong>
            </div>
            {tooltip.feat.flag !== "ok" && (
              <div
                className="mt-1 text-[10.5px] font-semibold"
                style={{ color: FLAG_META[tooltip.feat.flag]?.color ?? "#fbbf24" }}
              >
                Flag: {FLAG_META[tooltip.feat.flag]?.label ?? tooltip.feat.flag}
              </div>
            )}
          </div>
        )}
      </>
    );
  },
);
