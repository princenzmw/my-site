"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Camera,
  HelpCircle,
  Maximize2,
  Minus,
  Moon,
  PanelLeft,
  PanelRight,
  Plus,
  Sun,
  Upload,
} from "lucide-react";
import {
  buildCsv,
  buildDataset,
  buildGeoJsonExport,
  buildUrlQuery,
  computeBBox,
  computeColors,
  computeFitCamera,
  computeSliceSummary,
  filterFeatures,
  FOCUS_PRESETS,
  fmt,
  GEOJSON_URL,
  METRIC_ORDER,
  METRICS,
  normalizeCounty,
  parseUrlState,
  slugifyFilename,
  type AtlasDataset,
  type CameraState,
  type DrawerTab,
  type LayerToggles,
  type MetricKey,
  type MobileView,
  type RampKey,
  type RawWardFeatureCollection,
  type ScaleMode,
  type ViewportInsets,
  type WardFeature,
} from "@/lib/ward-atlas";
import {
  WardMapCanvas,
  type MapTelemetry,
  type WardMapCanvasHandle,
} from "@/components/ward-atlas/ward-map-canvas";
import { LeftFiltersRail } from "@/components/ward-atlas/left-filters-rail";
import { RightInspectorDrawer } from "@/components/ward-atlas/right-inspector-drawer";
import { LegendHistogram } from "@/components/ward-atlas/legend-histogram";
import { SearchOmnibox } from "@/components/ward-atlas/search-omnibox";
import { ShortcutsModal } from "@/components/ward-atlas/shortcuts-modal";

function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function useMounted(): boolean {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useIsMobile(): boolean {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(max-width: 1023px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(max-width: 1023px)").matches,
    () => false,
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function WardAtlasApp() {
  const mounted = useMounted();
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const { resolvedTheme, setTheme } = useTheme();
  const isLight = mounted ? resolvedTheme === "light" : false;

  const mapRef = React.useRef<WardMapCanvasHandle | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const zoomFnRef = React.useRef<((factor: number) => void) | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const camNonceRef = React.useRef(1);

  const [dataset, setDataset] = React.useState<AtlasDataset | null>(null);
  const [sourceLabel, setSourceLabel] = React.useState("kenya_1450_wards_simplified.geojson");
  const [loadPct, setLoadPct] = React.useState(12);
  const [loadMsg, setLoadMsg] = React.useState("Fetching kenya_1450_wards_simplified.geojson...");
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [showLoader, setShowLoader] = React.useState(true);

  const [metric, setMetric] = React.useState<MetricKey>("KNBS_2019_Calibrated_Pop_Int");
  const [scaleMode, setScaleMode] = React.useState<ScaleMode>("domain");
  const [ramp, setRamp] = React.useState<RampKey>("orbital");
  const [county, setCounty] = React.useState("ALL");
  const [constituency, setConstituency] = React.useState("ALL");
  const [flag, setFlag] = React.useState("ALL");
  const [preset, setPreset] = React.useState("kenya");

  const [selectedId, setSelectedId] = React.useState(-1);
  const [compareId, setCompareId] = React.useState(-1);
  const [hoveredId, setHoveredId] = React.useState(-1);
  const [scatterHoverId, setScatterHoverId] = React.useState(-1);
  const [hoveredBin, setHoveredBin] = React.useState(-1);
  const [activeTab, setActiveTab] = React.useState<DrawerTab>("inspect");

  const [leftCollapsed, setLeftCollapsed] = React.useState(false);
  const [rightCollapsed, setRightCollapsed] = React.useState(false);
  const [mobileView, setMobileView] = React.useState<MobileView>("map");
  const [kbdOpen, setKbdOpen] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  const [layers, setLayers] = React.useState<LayerToggles>({
    anomalies: true,
    labels: true,
    grid: true,
    borders: true,
    glow: true,
  });

  const [baseScale, setBaseScale] = React.useState(0.72);
  const [cameraTarget, setCameraTarget] = React.useState<{
    cam: CameraState;
    duration: number;
    nonce: number;
  } | null>(null);

  const [telemetry, setTelemetry] = React.useState<MapTelemetry>({
    coordText: "0.3500N, 37.9000E",
    scalePx: 60,
    scaleLabel: "100 km",
    zoomText: "1.0x",
  });

  const showToast = React.useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const isDesktopRef = React.useRef(true);
  React.useEffect(() => {
    const syncBreakpoint = () => {
      const desktop = window.innerWidth >= 1024;
      if (desktop && !isDesktopRef.current) {
        setLeftCollapsed(false);
        setRightCollapsed(false);
      } else if (!desktop && isDesktopRef.current) {
        setMobileView("map");
      }
      isDesktopRef.current = desktop;
    };
    const initialDesktop = window.innerWidth >= 1024;
    isDesktopRef.current = initialDesktop;
    window.addEventListener("resize", syncBreakpoint);
    return () => window.removeEventListener("resize", syncBreakpoint);
  }, []);

  const getInsets = React.useCallback((): ViewportInsets => {
    if (typeof window === "undefined") return { left: 320, right: 366, top: 82, bottom: 72 };
    if (window.innerWidth < 1024) return { left: 18, right: 18, top: 120, bottom: 84 };
    return {
      left: leftCollapsed ? 28 : 320,
      right: rightCollapsed ? 28 : 366,
      top: 82,
      bottom: 72,
    };
  }, [leftCollapsed, rightCollapsed]);

  const flyToFeatures = React.useCallback(
    (list: readonly WardFeature[], duration = 620) => {
      if (!list.length || typeof window === "undefined") return;
      const bbox = computeBBox(list);
      const cam = computeFitCamera(
        bbox,
        window.innerWidth,
        window.innerHeight,
        getInsets(),
        list.length === 1 ? 0.56 : 0.88,
      );
      camNonceRef.current += 1;
      setCameraTarget({ cam, duration, nonce: camNonceRef.current });
    },
    [getInsets],
  );

  // Derived slice & colors
  const { filtered, filteredSet } = React.useMemo(() => {
    if (!dataset) return { filtered: [] as WardFeature[], filteredSet: new Set<number>() };
    return filterFeatures(dataset.features, county, constituency, flag);
  }, [dataset, county, constituency, flag]);

  const colorResult = React.useMemo(() => {
    if (!dataset) return null;
    return computeColors(dataset.features, filtered, filteredSet, metric, scaleMode, ramp, isLight);
  }, [dataset, filtered, filteredSet, metric, scaleMode, ramp, isLight]);

  const summary = React.useMemo(
    () => computeSliceSummary(filtered, dataset?.nationalStats ?? null),
    [filtered, dataset],
  );

  const constituencyOptions = React.useMemo(() => {
    if (!dataset) return [] as string[];
    if (county === "ALL") return dataset.constituencies;
    return Array.from(
      new Set(dataset.features.filter((f) => f.countyLabel === county).map((f) => f.constituency)),
    ).sort((a, b) => a.localeCompare(b));
  }, [dataset, county]);

  // Apply parsed dataset & initial URL state
  const hydrateDataset = React.useCallback(
    (geojson: RawWardFeatureCollection, label: string) => {
      const ds = buildDataset(geojson);
      setDataset(ds);
      setSourceLabel(label);
      setLoadError(null);

      const url = parseUrlState(window.location.search);
      const initMetric = url.metric ?? "KNBS_2019_Calibrated_Pop_Int";
      const initScale = url.scaleMode ?? "domain";
      const initRamp = url.ramp ?? METRICS[initMetric].defaultRamp;
      const initCounty =
        url.county && ds.counties.some((c) => c.label === normalizeCounty(url.county))
          ? normalizeCounty(url.county)
          : "ALL";
      const initFlag = url.flag ?? "ALL";
      const initConst =
        url.constituency && ds.constituencies.includes(url.constituency) ? url.constituency : "ALL";

      setMetric(initMetric);
      setScaleMode(initScale);
      setRamp(initRamp);
      setCounty(initCounty);
      setConstituency(initConst);
      setFlag(initFlag);

      const desktop = window.innerWidth >= 1024;
      const ins: ViewportInsets = desktop
        ? { left: 320, right: 366, top: 82, bottom: 72 }
        : { left: 18, right: 18, top: 120, bottom: 84 };
      const fullCam = computeFitCamera(ds.worldBbox, window.innerWidth, window.innerHeight, ins, 0.88);
      setBaseScale(fullCam.s);

      const targetWard = url.ward
        ? ds.features.find((f) => f.code === url.ward || f.uid === url.ward) ?? null
        : null;

      if (targetWard) {
        setSelectedId(targetWard.id);
        setActiveTab("inspect");
        camNonceRef.current += 1;
        setCameraTarget({
          cam: computeFitCamera(targetWard.bbox, window.innerWidth, window.innerHeight, ins, 0.56),
          duration: 0,
          nonce: camNonceRef.current,
        });
      } else {
        const initFiltered = filterFeatures(ds.features, initCounty, initConst, initFlag).filtered;
        const bbox = initFiltered.length ? computeBBox(initFiltered) : ds.worldBbox;
        camNonceRef.current += 1;
        setCameraTarget({
          cam: computeFitCamera(bbox, window.innerWidth, window.innerHeight, ins, 0.88),
          duration: 0,
          nonce: camNonceRef.current,
        });
      }

      setShowLoader(false);
    },
    [],
  );

  // Auto-load bundled GeoJSON with streaming byte progress
  React.useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(GEOJSON_URL, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const total = Number(res.headers.get("content-length") || 0);
        let text: string;
        if (res.body && res.body.getReader && total > 0) {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let received = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            received += value.length;
            setLoadPct(Math.max(12, Math.min(92, Math.round((received / total) * 90))));
            setLoadMsg(
              `Streaming boundaries (${(received / 1e6).toFixed(2)} / ${(total / 1e6).toFixed(2)} MB)...`,
            );
          }
          text = await new Blob(chunks.map((c) => c.slice())).text();
        } else {
          setLoadPct(60);
          text = await res.text();
        }
        setLoadPct(96);
        setLoadMsg("Indexing 1,450 polygons and rankings...");
        const parsed = JSON.parse(text) as RawWardFeatureCollection;
        hydrateDataset(parsed, "kenya_1450_wards_simplified.geojson");
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        const message = err instanceof Error ? err.message : "network error";
        setLoadError(`Could not auto-load ${GEOJSON_URL} (${message}). Use Load above to select a local copy.`);
        setTimeout(() => setShowLoader(false), 3200);
      }
    })();
    return () => controller.abort();
  }, [hydrateDataset]);

  // Sync URL query params whenever active slice changes
  React.useEffect(() => {
    if (!dataset) return;
    const wardCode =
      selectedId >= 0 && dataset.features[selectedId] ? dataset.features[selectedId].code : null;
    const qs = buildUrlQuery({ metric, scaleMode, ramp, county, constituency, flag, wardCode });
    try {
      window.history.replaceState(null, "", qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
    } catch {
      // Ignore history restrictions in sandboxed embeds
    }
  }, [dataset, metric, scaleMode, ramp, county, constituency, flag, selectedId]);

  const selectWard = React.useCallback(
    (id: number, shiftKey: boolean, fly: boolean) => {
      if (!dataset || !dataset.features[id]) return;
      if (shiftKey) {
        setCompareId(id);
        showToast(`Pinned ${dataset.features[id].wardLabel} to compare`);
        return;
      }
      setSelectedId(id);
      setActiveTab("inspect");
      if (window.innerWidth >= 1024) setRightCollapsed(false);
      else setMobileView("drawer");
      if (fly) flyToFeatures([dataset.features[id]], 680);
    },
    [dataset, flyToFeatures, showToast],
  );

  const handleSetMetric = React.useCallback((mk: MetricKey) => {
    setMetric(mk);
    setRamp(METRICS[mk].defaultRamp);
  }, []);

  const handleCountyChange = React.useCallback(
    (value: string) => {
      if (!dataset) return;
      setCounty(value);
      setConstituency("ALL");
      setPreset(value === "ALL" ? "kenya" : value.toLowerCase());
      const next = filterFeatures(dataset.features, value, "ALL", flag).filtered;
      if (next.length) flyToFeatures(next, 620);
    },
    [dataset, flag, flyToFeatures],
  );

  const handleConstituencyChange = React.useCallback(
    (value: string) => {
      if (!dataset) return;
      setConstituency(value);
      const next = filterFeatures(dataset.features, county, value, flag).filtered;
      if (next.length) flyToFeatures(next, 620);
    },
    [dataset, county, flag, flyToFeatures],
  );

  const handleFlagChange = React.useCallback(
    (value: string) => {
      if (!dataset) return;
      setFlag(value);
      const next = filterFeatures(dataset.features, county, constituency, value).filtered;
      if (value !== "ALL" && next.length) flyToFeatures(next, 620);
    },
    [dataset, county, constituency, flyToFeatures],
  );

  const handleResetAll = React.useCallback(() => {
    if (!dataset) return;
    setCounty("ALL");
    setConstituency("ALL");
    setFlag("ALL");
    setPreset("kenya");
    setSelectedId(-1);
    setCompareId(-1);
    flyToFeatures(dataset.features, 600);
    showToast("Filters reset");
  }, [dataset, flyToFeatures, showToast]);

  const handlePreset = React.useCallback(
    (key: string) => {
      if (!dataset) return;
      setPreset(key);
      if (key === "kenya") {
        setCounty("ALL");
        setConstituency("ALL");
        setFlag("ALL");
        flyToFeatures(dataset.features, 620);
        return;
      }
      if (key === "kibish") {
        const w = dataset.features.find(
          (f) => f.flag === "worldpop_zero_footprint_border" || f.wardRaw.toUpperCase() === "KIBISH",
        );
        if (w) {
          setCounty("ALL");
          setConstituency("ALL");
          setFlag("ALL");
          selectWard(w.id, false, true);
        }
        return;
      }
      if (key === "dadaab") {
        const w = dataset.features.find((f) => f.wardRaw.toUpperCase().includes("DADAAB"));
        if (w) {
          setCounty("Garissa");
          setConstituency("ALL");
          setFlag("ALL");
          selectWard(w.id, false, true);
        }
        return;
      }
      const cName = normalizeCounty(key);
      const next = dataset.features.filter((f) => f.countyLabel === cName);
      if (next.length) {
        setCounty(cName);
        setConstituency("ALL");
        setFlag("ALL");
        flyToFeatures(next, 620);
      }
    },
    [dataset, flyToFeatures, selectWard],
  );

  const findOutlier = React.useCallback(
    (rawName: string) => {
      if (!dataset) return;
      const target = dataset.features.find(
        (f) => f.wardRaw.toUpperCase() === rawName.toUpperCase(),
      );
      if (!target) return;
      setCounty("ALL");
      setConstituency("ALL");
      setFlag("ALL");
      selectWard(target.id, false, true);
    },
    [dataset, selectWard],
  );

  const copyText = React.useCallback(
    (text: string, label: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast(`Copied ${label}`))
          .catch(() => showToast(`Copy failed: ${text}`));
      } else {
        showToast(text);
      }
    },
    [showToast],
  );

  const toggleTheme = React.useCallback(() => {
    setTheme(isLight ? "dark" : "light");
  }, [isLight, setTheme]);

  // Global keyboard shortcuts
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "Escape") {
        if (kbdOpen) {
          setKbdOpen(false);
          return;
        }
        if (selectedId >= 0) setSelectedId(-1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "1") handleSetMetric("KNBS_2019_Calibrated_Pop_Int");
      else if (e.key === "2") handleSetMetric("Density_Per_km2");
      else if (e.key === "3") handleSetMetric("IEBC_Registered_Voters_2022");
      else if (e.key === "4") handleSetMetric("Voters_Per_100_Residents");
      else if (e.key.toLowerCase() === "r" && dataset) {
        flyToFeatures(filtered.length ? filtered : dataset.features, 520);
      } else if (e.key.toLowerCase() === "a") {
        setLayers((prev) => ({ ...prev, anomalies: !prev.anomalies }));
      } else if (e.key.toLowerCase() === "b") {
        setLayers((prev) => ({ ...prev, borders: !prev.borders }));
      } else if (e.key.toLowerCase() === "g") {
        setLayers((prev) => ({ ...prev, grid: !prev.grid }));
      } else if (e.key.toLowerCase() === "l") {
        toggleTheme();
      } else if (e.key === "?") {
        setKbdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [kbdOpen, selectedId, dataset, filtered, handleSetMetric, flyToFeatures, toggleTheme]);

  // Local GeoJSON loader (button + drag-and-drop)
  const loadFile = React.useCallback(
    (file: File | undefined) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(String(ev.target?.result)) as RawWardFeatureCollection;
          hydrateDataset(parsed, file.name);
          showToast(`Loaded ${file.name}`);
        } catch (err) {
          showToast(`Invalid GeoJSON: ${err instanceof Error ? err.message : "parse error"}`);
        }
      };
      reader.readAsText(file);
    },
    [hydrateDataset, showToast],
  );

  const dragDepthRef = React.useRef(0);
  const handleDragEnter = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes("Files")) {
      dragDepthRef.current += 1;
      setDragOver(true);
    }
  };
  const handleDragLeave = () => {
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setDragOver(false);
    loadFile(e.dataTransfer.files[0]);
  };

  const handleExportCsv = () => {
    downloadBlob(
      new Blob([buildCsv(filtered)], { type: "text/csv;charset=utf-8" }),
      `kenya_wards_${slugifyFilename(county)}.csv`,
    );
    showToast(`Exported ${fmt(filtered.length)} rows to CSV`);
  };

  const handleExportGeoJson = () => {
    downloadBlob(
      new Blob([buildGeoJsonExport(filtered)], { type: "application/geo+json" }),
      `kenya_wards_${slugifyFilename(county)}.geojson`,
    );
    showToast(`Exported ${fmt(filtered.length)} features to GeoJSON`);
  };

  const handleExportPng = () => {
    mapRef.current?.exportPng(
      `Kenya 1,450-Ward Atlas | ${METRICS[metric].label} (${county === "ALL" ? "All 47 Counties" : county})`,
    );
    showToast("Saved PNG snapshot");
  };

  const registerZoomFn = React.useCallback((fn: (factor: number) => void) => {
    zoomFnRef.current = fn;
  }, []);

  const handleZoomIn = React.useCallback(() => zoomFnRef.current?.(1.55), []);
  const handleZoomOut = React.useCallback(() => zoomFnRef.current?.(1 / 1.55), []);
  const handleFitView = React.useCallback(() => {
    if (dataset) flyToFeatures(filtered.length ? filtered : dataset.features, 540);
  }, [dataset, filtered, flyToFeatures]);

  const effectiveLeftCollapsed = isMobile ? mobileView !== "filters" : leftCollapsed;
  const effectiveRightCollapsed = isMobile ? mobileView !== "drawer" : rightCollapsed;

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className="relative h-dvh w-full select-none overflow-hidden bg-[#eef3f9] text-slate-900 dark:bg-[#040914] dark:text-[#eaf2ff]"
      style={{
        backgroundImage: isLight
          ? "radial-gradient(1100px 740px at 50% 46%, rgba(190, 218, 250, 0.42), transparent 68%)"
          : "radial-gradient(1200px 760px at 52% 48%, rgba(14, 58, 118, 0.24), transparent 68%), radial-gradient(620px 420px at 88% 12%, rgba(34, 211, 238, 0.08), transparent 70%)",
      }}
    >
      <WardMapCanvas
        ref={mapRef}
        dataset={dataset}
        filtered={filtered}
        filteredSet={filteredSet}
        colorResult={colorResult}
        metric={metric}
        county={county}
        layers={layers}
        isLight={isLight}
        reducedMotion={reducedMotion}
        selectedId={selectedId}
        compareId={compareId}
        hoveredId={hoveredId}
        scatterHoverId={scatterHoverId}
        hoveredBin={hoveredBin}
        scaleMode={scaleMode}
        cameraTarget={cameraTarget}
        baseScale={baseScale}
        getInsets={getInsets}
        onHoverChange={setHoveredId}
        onSelectWard={selectWard}
        onTelemetry={setTelemetry}
        onZoomRequest={registerZoomFn}
      />

      {/* Top floating command bar */}
      <header className="fixed left-2 right-2 top-2 z-30 flex h-[52px] items-center justify-between gap-2 rounded-[14px] border border-slate-900/12 bg-white/85 px-2.5 shadow-xl backdrop-blur-xl dark:border-sky-300/16 dark:bg-[#081122]/80 lg:left-3 lg:right-3 lg:top-3 lg:h-[56px] lg:gap-2.5 lg:px-3">
        <div className="flex min-w-0 shrink-0 items-center gap-2.5">
          <Link
            href="/"
            title="Back to nzamuwe.com portfolio"
            aria-label="Back to nzamuwe.com"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-gradient-to-br from-sky-500 to-cyan-400 text-xs font-extrabold tracking-tighter text-[#031120] shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:brightness-110"
          >
            PN
          </Link>
          <div className="hidden min-w-0 sm:block">
            <div className="flex items-center gap-2 whitespace-nowrap text-sm font-bold leading-tight tracking-tight">
              <span
                aria-hidden
                className={`inline-block h-[7px] w-[7px] shrink-0 rounded-full ${
                  loadError
                    ? "bg-rose-500 shadow-[0_0_10px_#f43f5e]"
                    : dataset
                      ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
                      : "bg-amber-400 shadow-[0_0_10px_#fbbf24]"
                }`}
              />
              <span>Kenya 1,450-Ward Atlas</span>
            </div>
            <div className="hidden truncate text-[11px] text-slate-500 xl:block dark:text-[#6d85a6]">
              {loadError
                ? "GeoJSON load failed. Use Load button."
                : dataset
                  ? `${fmt(dataset.features.length)} wards | ${dataset.counties.length} counties | ${sourceLabel}`
                  : "Initializing orbital canvas..."}
            </div>
          </div>
        </div>

        {/* Metric selector pills */}
        <div
          role="group"
          aria-label="Map metric"
          className="fixed left-2 right-2 top-[66px] z-[28] flex items-center gap-1 overflow-x-auto rounded-[10px] border border-slate-900/12 bg-white/85 p-1 backdrop-blur-xl [scrollbar-width:none] dark:border-sky-300/16 dark:bg-[#081122]/80 lg:static lg:bg-slate-100/80 lg:p-0.5 lg:backdrop-blur-none lg:dark:bg-[#0e1c36]/60"
        >
          {METRIC_ORDER.map((mk) => {
            const active = metric === mk;
            return (
              <button
                key={mk}
                type="button"
                aria-pressed={active}
                onClick={() => handleSetMetric(mk)}
                className={`whitespace-nowrap rounded-[7px] px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-sky-500/15 text-sky-700 ring-1 ring-inset ring-sky-500/35 dark:bg-cyan-400/15 dark:text-cyan-400 dark:ring-cyan-400/35"
                    : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#9db2cf] dark:hover:bg-white/5 dark:hover:text-[#eaf2ff]"
                }`}
              >
                {METRICS[mk].short}
              </button>
            );
          })}
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 lg:flex-none">
          <SearchOmnibox
            features={dataset?.features ?? []}
            metric={metric}
            inputRef={searchInputRef}
            onSelect={(f) => {
              if (!filteredSet.has(f.id)) {
                setCounty("ALL");
                setConstituency("ALL");
                setFlag("ALL");
              }
              selectWard(f.id, false, true);
            }}
          />

          <button
            type="button"
            title="Toggle filters panel"
            aria-label="Toggle filters panel"
            aria-pressed={!effectiveLeftCollapsed}
            onClick={() => {
              if (window.innerWidth < 1024) setMobileView((v) => (v === "filters" ? "map" : "filters"));
              else setLeftCollapsed((v) => !v);
            }}
            className={`hidden h-[34px] w-[34px] shrink-0 place-items-center rounded-[9px] border transition-colors sm:grid ${
              !effectiveLeftCollapsed
                ? "border-sky-600 bg-sky-500/15 text-sky-700 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-cyan-400"
                : "border-slate-900/12 bg-slate-100/80 text-slate-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#9db2cf]"
            }`}
          >
            <PanelLeft className="h-4 w-4" aria-hidden />
          </button>

          <button
            type="button"
            title="Toggle inspector panel"
            aria-label="Toggle inspector panel"
            aria-pressed={!effectiveRightCollapsed}
            onClick={() => {
              if (window.innerWidth < 1024) setMobileView((v) => (v === "drawer" ? "map" : "drawer"));
              else setRightCollapsed((v) => !v);
            }}
            className={`hidden h-[34px] w-[34px] shrink-0 place-items-center rounded-[9px] border transition-colors sm:grid ${
              !effectiveRightCollapsed
                ? "border-sky-600 bg-sky-500/15 text-sky-700 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-cyan-400"
                : "border-slate-900/12 bg-slate-100/80 text-slate-600 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#9db2cf]"
            }`}
          >
            <PanelRight className="h-4 w-4" aria-hidden />
          </button>

          <button
            type="button"
            title="Switch light or dark theme (L)"
            aria-label="Toggle color theme"
            onClick={toggleTheme}
            className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[9px] border border-slate-900/12 bg-slate-100/80 text-slate-600 hover:border-sky-600 hover:text-sky-700 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#9db2cf] dark:hover:border-cyan-400 dark:hover:text-cyan-400"
          >
            {isLight ? <Moon className="h-4 w-4" aria-hidden /> : <Sun className="h-4 w-4" aria-hidden />}
          </button>

          <button
            type="button"
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
            onClick={() => setKbdOpen((v) => !v)}
            className="hidden h-[34px] w-[34px] shrink-0 place-items-center rounded-[9px] border border-slate-900/12 bg-slate-100/80 text-slate-600 hover:border-sky-600 hover:text-sky-700 sm:grid dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#9db2cf] dark:hover:border-cyan-400 dark:hover:text-cyan-400"
          >
            <HelpCircle className="h-4 w-4" aria-hidden />
          </button>

          <label
            title="Load a compatible local GeoJSON file"
            className="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] border border-slate-900/12 bg-slate-100/80 px-2.5 text-xs font-semibold text-slate-900 hover:border-sky-600 hover:bg-sky-500/10 dark:border-sky-300/16 dark:bg-[#0e1c36]/60 dark:text-[#eaf2ff] dark:hover:border-cyan-400 dark:hover:bg-cyan-400/15"
          >
            <Upload className="h-3.5 w-3.5 text-sky-700 dark:text-cyan-400" aria-hidden />
            <span className="hidden sm:inline">Load</span>
            <input
              type="file"
              accept=".geojson,.json"
              className="hidden"
              onChange={(e) => {
                loadFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </header>

      <LeftFiltersRail
        dataset={dataset}
        summary={summary}
        county={county}
        constituency={constituency}
        constituencyOptions={constituencyOptions}
        flag={flag}
        scaleMode={scaleMode}
        ramp={ramp}
        layers={layers}
        collapsed={effectiveLeftCollapsed}
        onCountyChange={handleCountyChange}
        onConstituencyChange={handleConstituencyChange}
        onFlagChange={handleFlagChange}
        onScaleChange={setScaleMode}
        onRampChange={setRamp}
        onToggleLayer={(key) => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))}
        onResetAll={handleResetAll}
      />

      <RightInspectorDrawer
        dataset={dataset}
        filtered={filtered}
        filteredSet={filteredSet}
        colorResult={colorResult}
        metric={metric}
        activeTab={activeTab}
        selectedId={selectedId}
        compareId={compareId}
        isLight={isLight}
        collapsed={effectiveRightCollapsed}
        onTabChange={setActiveTab}
        onClearSelected={() => setSelectedId(-1)}
        onSelectWard={(id, fly) => selectWard(id, false, fly)}
        onToggleCompare={(id) => {
          if (compareId === id) {
            setCompareId(-1);
            showToast("Removed comparison pin");
          } else {
            setCompareId(id);
            showToast(`Pinned ${dataset?.features[id]?.wardLabel ?? "ward"}. Click another ward to compare.`);
          }
        }}
        onClearCompare={() => setCompareId(-1)}
        onFilterCounty={handleCountyChange}
        onFindOutlier={findOutlier}
        onHoverWard={setHoveredId}
        onScatterHover={setScatterHoverId}
        onCopy={copyText}
        onExportCsv={handleExportCsv}
        onExportGeoJson={handleExportGeoJson}
        onExportPng={handleExportPng}
      />

      {/* Floating zoom & snapshot controls */}
      <div
        className={`fixed bottom-[64px] right-2 z-[25] flex flex-col gap-1.5 transition-[right] duration-300 lg:bottom-3 ${
          rightCollapsed ? "lg:right-3" : "lg:right-[356px]"
        }`}
      >
        <button
          type="button"
          title="Zoom in"
          aria-label="Zoom in"
          onClick={handleZoomIn}
          className="grid h-[34px] w-[34px] place-items-center rounded-[9px] border border-slate-900/12 bg-white/85 text-slate-600 shadow-lg backdrop-blur-xl hover:border-sky-600 hover:text-sky-700 dark:border-sky-300/16 dark:bg-[#081122]/80 dark:text-[#9db2cf] dark:hover:border-cyan-400 dark:hover:text-cyan-400"
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          title="Zoom out"
          aria-label="Zoom out"
          onClick={handleZoomOut}
          className="grid h-[34px] w-[34px] place-items-center rounded-[9px] border border-slate-900/12 bg-white/85 text-slate-600 shadow-lg backdrop-blur-xl hover:border-sky-600 hover:text-sky-700 dark:border-sky-300/16 dark:bg-[#081122]/80 dark:text-[#9db2cf] dark:hover:border-cyan-400 dark:hover:text-cyan-400"
        >
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          title="Fit map view"
          aria-label="Fit map view"
          onClick={handleFitView}
          className="grid h-[34px] w-[34px] place-items-center rounded-[9px] border border-slate-900/12 bg-white/85 text-slate-600 shadow-lg backdrop-blur-xl hover:border-sky-600 hover:text-sky-700 dark:border-sky-300/16 dark:bg-[#081122]/80 dark:text-[#9db2cf] dark:hover:border-cyan-400 dark:hover:text-cyan-400"
        >
          <Maximize2 className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          title="Save map PNG snapshot"
          aria-label="Save map PNG snapshot"
          onClick={handleExportPng}
          className="grid h-[34px] w-[34px] place-items-center rounded-[9px] border border-slate-900/12 bg-white/85 text-slate-600 shadow-lg backdrop-blur-xl hover:border-sky-600 hover:text-sky-700 dark:border-sky-300/16 dark:bg-[#081122]/80 dark:text-[#9db2cf] dark:hover:border-cyan-400 dark:hover:text-cyan-400"
        >
          <Camera className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {/* Bottom-left presets & coordinate telemetry */}
      <div className="fixed bottom-[64px] left-2 z-[26] flex max-w-[calc(100vw-74px)] flex-wrap items-center gap-2 lg:bottom-3 lg:left-3 lg:max-w-[calc(100vw-420px)]">
        <div
          role="group"
          aria-label="Focus presets"
          className="flex items-center gap-0.5 overflow-x-auto rounded-[11px] border border-slate-900/12 bg-white/85 p-1 shadow-xl backdrop-blur-xl [scrollbar-width:none] dark:border-sky-300/16 dark:bg-[#081122]/80"
        >
          {FOCUS_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => handlePreset(p.key)}
              className={`h-7 whitespace-nowrap rounded-[7px] px-2.5 text-[11px] font-semibold transition-colors ${
                preset === p.key
                  ? "bg-sky-500/15 text-sky-700 dark:bg-cyan-400/15 dark:text-cyan-400"
                  : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#9db2cf] dark:hover:bg-white/5 dark:hover:text-[#eaf2ff]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="hidden h-9 items-center gap-3 whitespace-nowrap rounded-[11px] border border-slate-900/12 bg-white/85 px-3 font-mono text-[11px] tabular-nums text-slate-600 shadow-xl backdrop-blur-xl xl:flex dark:border-sky-300/16 dark:bg-[#081122]/80 dark:text-[#9db2cf]">
          <span>{telemetry.coordText}</span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 border-[1.5px] border-t-0 border-sky-600 transition-[width] dark:border-cyan-400"
              style={{ width: telemetry.scalePx }}
            />
            <span>{telemetry.scaleLabel}</span>
          </span>
          <span>{telemetry.zoomText}</span>
        </div>
      </div>

      <LegendHistogram
        metric={metric}
        scaleMode={scaleMode}
        ramp={ramp}
        colorResult={colorResult}
        hoveredBin={hoveredBin}
        onHoverBin={setHoveredBin}
        rightCollapsed={rightCollapsed}
      />

      {/* Mobile bottom switcher */}
      <nav
        aria-label="Mobile view switcher"
        className="fixed bottom-2 left-2 right-2 z-[45] grid h-[46px] grid-cols-3 gap-1 rounded-[13px] border border-slate-900/12 bg-white/90 p-1 shadow-xl backdrop-blur-xl dark:border-sky-300/16 dark:bg-[#081122]/90 lg:hidden"
      >
        {(
          [
            ["map", "Map"],
            ["filters", "Filters"],
            ["drawer", "Inspect"],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            aria-pressed={mobileView === mode}
            onClick={() => setMobileView(mode)}
            className={`rounded-[9px] text-xs font-semibold transition-colors ${
              mobileView === mode
                ? "bg-sky-500/15 text-sky-700 dark:bg-cyan-400/15 dark:text-cyan-400"
                : "text-slate-600 dark:text-[#9db2cf]"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Loading overlay */}
      {showLoader && (
        <div className="absolute inset-0 z-[70] flex items-center justify-center bg-[#040914]/72 backdrop-blur-sm">
          <div className="w-[min(380px,90vw)] rounded-2xl border border-sky-300/35 bg-[#070f1f]/95 p-6 text-[#eaf2ff] shadow-2xl">
            <div className="text-[15px] font-bold tracking-tight">Loading Kenya 1,450-Ward Atlas</div>
            <div className="mb-3.5 mt-1 text-xs text-[#9db2cf]">{loadMsg}</div>
            <div className="h-[5px] overflow-hidden rounded-full bg-slate-400/20">
              <div
                className="h-full rounded-full transition-[width] duration-200"
                style={{
                  width: `${loadPct}%`,
                  background: loadError
                    ? "#fb7185"
                    : "linear-gradient(90deg, #3b82f6, #22d3ee)",
                }}
              />
            </div>
            {loadError && <div className="mt-3 text-xs leading-relaxed text-amber-300">{loadError}</div>}
          </div>
        </div>
      )}

      {/* Drag & drop overlay */}
      {dragOver && (
        <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center border-2 border-dashed border-cyan-400 bg-[#040914]/82 backdrop-blur-md">
          <div className="rounded-2xl border border-sky-300/35 bg-[#070f1f]/95 px-9 py-7 text-center text-[#eaf2ff] shadow-2xl">
            <h2 className="mb-1.5 text-lg font-bold">Drop GeoJSON to inspect</h2>
            <p className="text-[13px] text-[#9db2cf]">
              Loads locally in your browser. Zero bytes leave your device.
            </p>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-[78px] z-[80] -translate-x-1/2 rounded-full border border-slate-900/15 bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-xl dark:border-sky-300/35 dark:bg-[#070f1f]/95 dark:text-[#eaf2ff]"
        >
          {toast}
        </div>
      )}

      <ShortcutsModal open={kbdOpen} onClose={() => setKbdOpen(false)} />
    </div>
  );
}
