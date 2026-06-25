"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Shield, ArrowLeft, Download, RefreshCw, ArrowRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import DamageOverlayCanvas from "@/components/DamageOverlayCanvas";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import ResultCard from "@/components/ResultCard";
import { ScanResult } from "@/lib/types";

function levelRank(level: string) {
  return ["NONE","LOW","MEDIUM","HIGH","CRITICAL"].indexOf(level);
}
function deltaColor(d: number) {
  return d > 0 ? "text-sentinel-danger" : d < 0 ? "text-sentinel-accent" : "text-sentinel-muted";
}
function levelColorClass(l: string) {
  switch (l) {
    case "CRITICAL": return "text-red-400";
    case "HIGH":     return "text-sentinel-danger";
    case "MEDIUM":   return "text-yellow-400";
    case "LOW":      return "text-blue-400";
    default:         return "text-sentinel-accent";
  }
}

function DeltaRow({ label, before, after, unit = "" }: {
  label: string; before: number; after: number; unit?: string;
}) {
  const delta = after - before;
  const sign  = delta > 0 ? "+" : "";
  const Icon  = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  return (
    <div className="flex justify-between items-center py-2 border-b border-sentinel-border/40 last:border-0">
      <span className="font-mono text-xs text-sentinel-muted">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-[#64B5F6]">{before.toFixed(1)}{unit}</span>
        <ArrowRight className="w-3 h-3 text-sentinel-muted/30" />
        <span className="font-mono text-xs text-sentinel-accent">{after.toFixed(1)}{unit}</span>
        <span className={`font-mono text-xs font-semibold flex items-center gap-0.5 ml-1 ${deltaColor(delta)}`}>
          <Icon className="w-3 h-3" />{sign}{delta.toFixed(1)}{unit}
        </span>
      </div>
    </div>
  );
}

export default function CompareContent() {
  const router   = useRouter();
  const params   = useSearchParams();
  const beforeId = params.get("before");
  const afterId  = params.get("after");

  const [before,  setBefore]  = useState<ScanResult | null>(null);
  const [after,   setAfter]   = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    if (!beforeId || !afterId) {
      setError("Missing scan IDs. Please run a new comparison.");
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const [bRes, aRes] = await Promise.all([
          fetch(`/api/results/${beforeId}`),
          fetch(`/api/results/${afterId}`),
        ]);
        if (!bRes.ok) throw new Error("Could not load BEFORE scan result.");
        if (!aRes.ok) throw new Error("Could not load AFTER scan result.");
        const [bData, aData] = await Promise.all([bRes.json(), aRes.json()]);
        setBefore(bData);
        setAfter(aData);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    })();
  }, [beforeId, afterId]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full border-2 border-sentinel-accent border-t-transparent animate-spin mx-auto mb-4" />
        <p className="font-mono text-xs text-sentinel-muted">LOADING COMPARISON...</p>
      </div>
    </div>
  );

  if (error || !before || !after) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center sentinel-panel rounded p-8 max-w-md">
        <div className="text-sentinel-danger text-4xl mb-4">⚠</div>
        <h2 className="font-display text-2xl tracking-widest text-sentinel-danger mb-2">COMPARISON ERROR</h2>
        <p className="font-mono text-xs text-sentinel-muted mb-6">{error || "Results not found"}</p>
        <button onClick={() => router.push("/")}
          className="font-mono text-xs text-sentinel-accent border border-sentinel-accent/30 px-4 py-2 rounded hover:bg-sentinel-accent/10 transition-colors">
          ← NEW SCAN
        </button>
      </div>
    </div>
  );

  const rankDelta = levelRank(after.damageLevel) - levelRank(before.damageLevel);
  const summaryLabel = rankDelta > 0 ? "DAMAGE WORSENED" : rankDelta < 0 ? "DAMAGE IMPROVED" : "DAMAGE UNCHANGED";
  const summaryColor = rankDelta > 0 ? "text-sentinel-danger" : rankDelta < 0 ? "text-sentinel-accent" : "text-sentinel-muted";

  const exportReport = () => {
    const blob = new Blob([JSON.stringify({ before, after }, null, 2)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url;
    a.download = `sentinel-compare-${before.scanId}-vs-${after.scanId}.json`;
    a.click();
  };

  return (
    <main className="min-h-screen grid-overlay">
      <header className="flex items-center justify-between px-6 py-5 border-b border-sentinel-border/50">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-sentinel-accent" strokeWidth={1.5} />
          <span className="font-display text-xl tracking-[0.2em] text-sentinel-accent">SENTINEL</span>
          <span className="font-mono text-xs text-sentinel-muted border-l border-sentinel-border pl-3">COMPARISON RESULTS</span>
        </div>
        <button onClick={() => router.push("/")}
          className="flex items-center gap-2 font-mono text-xs text-sentinel-muted hover:text-sentinel-accent transition-colors">
          <ArrowLeft className="w-4 h-4" /> NEW SCAN
        </button>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Title */}
        <div className="animate-fade-in-up opacity-0 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-sentinel-muted mb-1">
              BEFORE: {before.scanId.slice(0,8)}… / AFTER: {after.scanId.slice(0,8)}…
            </p>
            <h1 className="font-display text-3xl md:text-4xl tracking-widest">BEFORE / AFTER COMPARISON</h1>
          </div>
          <span className={`font-display text-2xl tracking-widest ${summaryColor}`}>{summaryLabel}</span>
        </div>

        {/* Summary cards */}
        <div className="animate-fade-in-up opacity-0 delay-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "AREA AFFECTED", bv: `${before.affectedArea.toFixed(1)}%`,          av: `${after.affectedArea.toFixed(1)}%`,         delta: after.affectedArea - before.affectedArea },
            { label: "DAMAGE LEVEL",  bv: before.damageLevel,                            av: after.damageLevel,                           delta: rankDelta, isText: true },
            { label: "REGIONS FOUND", bv: `${before.detectedRegions.length}`,            av: `${after.detectedRegions.length}`,           delta: after.detectedRegions.length - before.detectedRegions.length },
          ].map(({ label, bv, av, delta, isText }) => (
            <div key={label} className="sentinel-panel rounded p-4 text-center">
              <div className="font-mono text-xs text-sentinel-muted mb-3">{label}</div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="font-display text-lg text-[#64B5F6]">{bv}</span>
                <ArrowRight className="w-4 h-4 text-sentinel-muted/30" />
                <span className={`font-display text-lg ${isText ? levelColorClass(av) : "text-sentinel-accent"}`}>{av}</span>
              </div>
              {!isText && (
                <div className={`font-mono text-xs font-semibold ${deltaColor(delta)}`}>
                  {delta > 0 ? "+" : ""}{delta.toFixed(1)} change
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Side-by-side overlays */}
        <div className="animate-fade-in-up opacity-0 delay-200 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {([
            { result: before, tag: "BEFORE", color: "#64B5F6" },
            { result: after,  tag: "AFTER",  color: "#00FFB2" },
          ] as { result: ScanResult; tag: string; color: string }[]).map(({ result, tag, color }) => (
            <div key={tag} className="space-y-3">
              <div className="font-mono text-xs text-sentinel-muted flex items-center gap-2">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: color }} />
                <span style={{ color }}>{tag}</span>
                <span className="text-sentinel-muted/50 ml-auto">
                  {result.detectedRegions.length} region(s) —{" "}
                  <span className={levelColorClass(result.damageLevel)}>{result.damageLevel}</span>
                </span>
              </div>
              <div className="rounded border overflow-hidden" style={{ borderColor: color + "40" }}>
                <DamageOverlayCanvas
                  imageUrl={result.imageUrl}
                  boundingBoxes={result.boundingBoxes}
                  heatmapData={result.heatmapData}
                  damageLevel={result.damageLevel}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Delta + confidence */}
        <div className="animate-fade-in-up opacity-0 delay-300 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="sentinel-panel rounded p-5">
            <div className="font-mono text-xs mb-4 tracking-widest" style={{ color: "#64B5F6" }}>BEFORE — METRICS</div>
            <ConfidenceMeter result={before} />
          </div>
          <div className="sentinel-panel rounded p-5 space-y-4">
            <div className="font-mono text-xs text-sentinel-muted tracking-widest">CHANGE SUMMARY</div>
            <DeltaRow label="CONFIDENCE"    before={before.confidence * 100} after={after.confidence * 100} unit="%" />
            <DeltaRow label="AREA AFFECTED" before={before.affectedArea}     after={after.affectedArea}     unit="%" />
            <DeltaRow label="REGION COUNT"  before={before.detectedRegions.length} after={after.detectedRegions.length} />
            <DeltaRow label="PROC TIME"     before={before.processingTime}   after={after.processingTime}   unit="ms" />
            <div className="pt-4 border-t border-sentinel-border/40 space-y-3">
              <div>
                <div className="font-mono text-xs mb-1" style={{ color: "#64B5F6" }}>BEFORE — RECOMMENDATION</div>
                <p className="text-sentinel-text text-xs leading-relaxed">{before.recommendation}</p>
              </div>
              <div>
                <div className="font-mono text-xs text-sentinel-accent mb-1">AFTER — RECOMMENDATION</div>
                <p className="text-sentinel-text text-xs leading-relaxed">{after.recommendation}</p>
              </div>
            </div>
          </div>
          <div className="sentinel-panel rounded p-5">
            <div className="font-mono text-xs text-sentinel-accent mb-4 tracking-widest">AFTER — METRICS</div>
            <ConfidenceMeter result={after} />
          </div>
        </div>

        {/* Detected regions side by side */}
        <div className="animate-fade-in-up opacity-0 delay-400 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {([
            { result: before, tag: "BEFORE", color: "#64B5F6" },
            { result: after,  tag: "AFTER",  color: "#00FFB2" },
          ] as { result: ScanResult; tag: string; color: string }[]).map(({ result, tag, color }) => (
            <div key={tag}>
              <div className="font-mono text-xs mb-3 flex items-center gap-2" style={{ color }}>
                <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                {tag} — DETECTED REGIONS ({result.detectedRegions.length})
              </div>
              {result.detectedRegions.length === 0 ? (
                <div className="sentinel-panel rounded p-4 text-center font-mono text-xs text-sentinel-muted">
                  NO DAMAGE REGIONS DETECTED
                </div>
              ) : (
                <div className="space-y-3">
                  {result.detectedRegions.map((region, i) => (
                    <ResultCard key={i} region={region} index={i} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="animate-fade-in-up opacity-0 delay-500 flex flex-col sm:flex-row gap-3">
          <button onClick={() => router.push("/")}
            className="flex-1 flex items-center justify-center gap-2 bg-sentinel-accent text-sentinel-bg font-display tracking-widest py-3 px-4 rounded hover:bg-sentinel-accentDim transition-colors">
            <RefreshCw className="w-4 h-4" /> NEW COMPARISON
          </button>
          <button onClick={exportReport}
            className="flex-1 flex items-center justify-center gap-2 border border-sentinel-border font-mono text-xs text-sentinel-muted py-3 px-4 rounded hover:border-sentinel-accent/30 hover:text-sentinel-accent transition-colors">
            <Download className="w-4 h-4" /> EXPORT COMPARISON REPORT
          </button>
        </div>
      </div>
    </main>
  );
}
