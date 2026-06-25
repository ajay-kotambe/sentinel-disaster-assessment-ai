"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, ArrowLeft, Download, RefreshCw } from "lucide-react";
import ResultCard from "@/components/ResultCard";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import DamageOverlayCanvas from "@/components/DamageOverlayCanvas";
import { ScanResult } from "@/lib/types";

export default function ResultsPage({
  params,
}: {
  params: { scanId: string };
}) {
  const router = useRouter();
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await fetch(`/api/results/${params.scanId}`);
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to fetch results");
        }
        const data = await res.json();
        setResult(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [params.scanId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-2 border-sentinel-accent border-t-transparent animate-spin mx-auto mb-4" />
          <p className="font-mono text-xs text-sentinel-muted">LOADING RESULTS...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center sentinel-panel rounded p-8 max-w-md">
          <div className="text-sentinel-danger text-4xl mb-4">⚠</div>
          <h2 className="font-display text-2xl tracking-widest text-sentinel-danger mb-2">
            SCAN ERROR
          </h2>
          <p className="font-mono text-xs text-sentinel-muted mb-6">
            {error || "Results not found"}
          </p>
          <button
            onClick={() => router.push("/")}
            className="font-mono text-xs text-sentinel-accent border border-sentinel-accent/30 px-4 py-2 rounded hover:bg-sentinel-accent/10 transition-colors"
          >
            ← NEW SCAN
          </button>
        </div>
      </div>
    );
  }

  const damageColor =
    result.damageLevel === "HIGH" || result.damageLevel === "CRITICAL"
      ? "text-sentinel-danger"
      : result.damageLevel === "MEDIUM"
      ? "text-yellow-400"
      : "text-sentinel-accent";

  return (
    <main className="min-h-screen grid-overlay">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 border-b border-sentinel-border/50">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-sentinel-accent" strokeWidth={1.5} />
          <span className="font-display text-xl tracking-[0.2em] text-sentinel-accent">
            SENTINEL
          </span>
          <span className="font-mono text-xs text-sentinel-muted border-l border-sentinel-border pl-3">
            SCAN RESULTS
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 font-mono text-xs text-sentinel-muted hover:text-sentinel-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            NEW SCAN
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Scan ID & Meta */}
        <div className="animate-fade-in-up opacity-0 flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="font-mono text-xs text-sentinel-muted mb-1">
              SCAN ID: {result.scanId}
            </div>
            <h1 className="font-display text-3xl md:text-4xl tracking-widest">
              ANALYSIS COMPLETE
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className={`font-display text-lg tracking-widest ${damageColor}`}>
              {result.damageLevel} DAMAGE
            </span>
            <span className="font-mono text-xs text-sentinel-muted">
              ({(result.confidence * 100).toFixed(1)}% confidence)
            </span>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Image + overlay */}
          <div className="lg:col-span-2 space-y-6">
            <div className="animate-fade-in-up opacity-0 delay-100">
              <div className="font-mono text-xs text-sentinel-muted mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sentinel-accent animate-pulse" />
                TARGET IMAGE — DAMAGE OVERLAY
              </div>
              <DamageOverlayCanvas
                imageUrl={result.imageUrl}
                boundingBoxes={result.boundingBoxes}
                heatmapData={result.heatmapData}
                damageLevel={result.damageLevel}
              />
            </div>

            {/* Damage regions */}
            <div className="animate-fade-in-up opacity-0 delay-200">
              <div className="font-mono text-xs text-sentinel-muted mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sentinel-accent animate-pulse" />
                DETECTED DAMAGE REGIONS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.detectedRegions.map((region, i) => (
                  <ResultCard key={i} region={region} index={i} />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Metrics */}
          <div className="space-y-4">
            <div className="animate-fade-in-up opacity-0 delay-200">
              <div className="font-mono text-xs text-sentinel-muted mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sentinel-accent animate-pulse" />
                CONFIDENCE METRICS
              </div>
              <ConfidenceMeter result={result} />
            </div>

            {/* Summary stats */}
            <div className="animate-fade-in-up opacity-0 delay-300 sentinel-panel rounded p-5">
              <div className="font-mono text-xs text-sentinel-muted mb-4 tracking-widest">
                SCAN SUMMARY
              </div>
              <div className="space-y-3">
                {[
                  { label: "DAMAGE LEVEL", value: result.damageLevel, color: damageColor },
                  {
                    label: "OVERALL CONFIDENCE",
                    value: `${(result.confidence * 100).toFixed(1)}%`,
                    color: "text-sentinel-text",
                  },
                  {
                    label: "REGIONS DETECTED",
                    value: result.detectedRegions.length.toString(),
                    color: "text-sentinel-text",
                  },
                  {
                    label: "AREA AFFECTED",
                    value: `${result.affectedArea.toFixed(1)}%`,
                    color:
                      result.affectedArea > 50
                        ? "text-sentinel-danger"
                        : result.affectedArea > 25
                        ? "text-yellow-400"
                        : "text-sentinel-accent",
                  },
                  {
                    label: "PROCESSED IN",
                    value: `${result.processingTime}ms`,
                    color: "text-sentinel-text",
                  },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="flex justify-between items-center py-2 border-b border-sentinel-border/50 last:border-0"
                  >
                    <span className="font-mono text-xs text-sentinel-muted">{label}</span>
                    <span className={`font-mono text-xs font-medium ${color}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendation */}
            <div className="animate-fade-in-up opacity-0 delay-400 sentinel-panel rounded p-5 border-l-2 border-l-sentinel-accent/50">
              <div className="font-mono text-xs text-sentinel-muted mb-2 tracking-widest">
                AI RECOMMENDATION
              </div>
              <p className="text-sentinel-text text-sm leading-relaxed">
                {result.recommendation}
              </p>
            </div>

            {/* Actions */}
            <div className="animate-fade-in-up opacity-0 delay-500 space-y-2">
              <button
                onClick={() => router.push("/")}
                className="w-full flex items-center justify-center gap-2 bg-sentinel-accent text-sentinel-bg font-display tracking-widest py-3 px-4 rounded hover:bg-sentinel-accentDim transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                NEW SCAN
              </button>
              <button
                onClick={() => {
                  const data = JSON.stringify(result, null, 2);
                  const blob = new Blob([data], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `sentinel-scan-${result.scanId}.json`;
                  a.click();
                }}
                className="w-full flex items-center justify-center gap-2 border border-sentinel-border font-mono text-xs text-sentinel-muted py-3 px-4 rounded hover:border-sentinel-accent/30 hover:text-sentinel-accent transition-colors"
              >
                <Download className="w-4 h-4" />
                EXPORT REPORT
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
