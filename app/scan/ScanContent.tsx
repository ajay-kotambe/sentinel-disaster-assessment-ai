"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Shield, Cpu, Eye, Activity, Lock, AlertTriangle } from "lucide-react";

const STAGES = [
  { label: "INITIALISING NEURAL NETWORK", icon: Cpu },
  { label: "PREPROCESSING IMAGE DATA", icon: Eye },
  { label: "RUNNING CNN INFERENCE", icon: Cpu },
  { label: "GENERATING GRAD-CAM HEATMAP", icon: Activity },
  { label: "EXTRACTING DAMAGE REGIONS", icon: Eye },
  { label: "COMPUTING CONFIDENCE SCORES", icon: Shield },
  { label: "FINALISING ANALYSIS REPORT", icon: Lock },
] as const;

const STAGE_DURATIONS = [600, 700, 1200, 800, 700, 600, 400]; // ms

export default function ScanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scanId = searchParams.get("id");

  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);

  const totalDuration = STAGE_DURATIONS.reduce((a, b) => a + b, 0);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(Date.now());

  // Smooth progress animation
  useEffect(() => {
    const animate = () => {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.min((elapsed / totalDuration) * 99, 99);
      setProgress(pct);

      let accumulated = 0;
      let stage = 0;
      for (let i = 0; i < STAGE_DURATIONS.length; i++) {
        accumulated += STAGE_DURATIONS[i];
        if (elapsed < accumulated) {
          stage = i;
          break;
        } else {
          stage = Math.min(i + 1, STAGE_DURATIONS.length - 1);
        }
      }

      setStageIndex((prev) => {
        if (stage > prev) {
          setLog((l) => [
            ...l,
            `[${new Date().toLocaleTimeString()}] ${STAGES[prev].label} — OK`,
          ]);
        }
        return stage;
      });

      if (elapsed < totalDuration + 500) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [totalDuration]);

  // Poll for results
  useEffect(() => {
    if (!scanId) {
      setError("No scan ID provided. Please upload an image first.");
      return;
    }

    // Validate UUID format client-side before even polling
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(scanId)) {
      setError("Malformed scan ID. Please try uploading again.");
      return;
    }

    let attempts = 0;
    const maxAttempts = 60; // 30 seconds total

    const poll = setInterval(async () => {
      attempts++;
      try {
        const res = await fetch(`/api/results/${scanId}`);

        if (res.ok) {
          clearInterval(poll);
          setProgress(100);
          setTimeout(() => router.push(`/results/${scanId}`), 400);
          return;
        }

        if (res.status === 404) {
          // Still processing — keep polling
          return;
        }

        // Any other status is a real error — stop polling
        const data = await res.json().catch(() => ({}));
        clearInterval(poll);
        setError(data.error || `Unexpected server error (${res.status}). Please try again.`);
      } catch {
        // Network hiccup — keep trying until maxAttempts
      }

      if (attempts >= maxAttempts) {
        clearInterval(poll);
        setError("Scan timed out after 30 seconds. Please try again.");
      }
    }, 500);

    return () => clearInterval(poll);
  }, [scanId, router]);

  const CurrentIcon = STAGES[stageIndex].icon;

  if (error) {
    return (
      <main className="min-h-screen grid-overlay flex items-center justify-center px-6">
        <div className="sentinel-panel rounded p-10 max-w-md w-full text-center space-y-6">
          <AlertTriangle className="w-10 h-10 text-sentinel-danger mx-auto" />
          <div>
            <h2 className="font-display text-2xl tracking-widest text-sentinel-danger mb-2">
              SCAN FAILED
            </h2>
            <p className="font-mono text-xs text-sentinel-muted">{error}</p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="bg-sentinel-accent text-sentinel-bg font-display tracking-widest px-8 py-3 rounded hover:bg-sentinel-accentDim transition-colors"
          >
            TRY AGAIN
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen grid-overlay flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-lg space-y-10">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3">
          <div className="relative">
            <Shield className="w-7 h-7 text-sentinel-accent" strokeWidth={1.5} />
            <div className="absolute inset-0 blur-md bg-sentinel-accent/30 rounded-full" />
          </div>
          <span className="font-display text-2xl tracking-[0.2em] text-sentinel-accent text-glow-accent">
            SENTINEL
          </span>
        </div>

        {/* Radar */}
        <div className="flex justify-center">
          <div className="relative w-48 h-48">
            {[1, 0.75, 0.5, 0.25].map((scale, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-sentinel-accent/20"
                style={{
                  width: `${scale * 100}%`,
                  height: `${scale * 100}%`,
                  top: `${(1 - scale) * 50}%`,
                  left: `${(1 - scale) * 50}%`,
                }}
              />
            ))}

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-px bg-sentinel-accent/10" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-full w-px bg-sentinel-accent/10" />
            </div>

            <div
              className="absolute inset-0 rounded-full overflow-hidden"
              style={{ animation: "radarSweep 2s linear infinite" }}
            >
              <div
                className="absolute top-1/2 left-1/2 w-1/2 origin-left"
                style={{
                  height: "2px",
                  marginTop: "-1px",
                  background: "linear-gradient(90deg, rgba(0,255,178,0.9), transparent)",
                  boxShadow: "0 0 8px rgba(0,255,178,0.5)",
                }}
              />
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "conic-gradient(from 0deg, rgba(0,255,178,0.12) 0deg, transparent 90deg)",
                }}
              />
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="w-3 h-3 rounded-full bg-sentinel-accent animate-pulse"
                style={{ boxShadow: "0 0 16px rgba(0,255,178,0.9)" }}
              />
            </div>

            {[
              { top: "22%", left: "62%", delay: "0.4s" },
              { top: "58%", left: "28%", delay: "1.1s" },
              { top: "72%", left: "65%", delay: "1.7s" },
              { top: "30%", left: "35%", delay: "0.9s" },
            ].map((pos, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-sentinel-accent"
                style={{
                  top: pos.top,
                  left: pos.left,
                  animation: `ping 2s cubic-bezier(0,0,0.2,1) infinite`,
                  animationDelay: pos.delay,
                  boxShadow: "0 0 6px rgba(0,255,178,0.8)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Current stage */}
        <div className="sentinel-panel rounded p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded border border-sentinel-accent/30 bg-sentinel-accent/5 flex items-center justify-center shrink-0">
            <CurrentIcon
              className="w-4 h-4 text-sentinel-accent animate-pulse"
              strokeWidth={1.5}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-mono text-xs text-sentinel-accent mb-2 truncate">
              {STAGES[stageIndex].label}
            </div>
            <div className="w-full h-1.5 bg-sentinel-border rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(90deg, #00CC8E, #00FFB2)",
                  boxShadow: "0 0 8px rgba(0,255,178,0.5)",
                }}
              />
            </div>
          </div>
          <span className="font-display text-xl text-sentinel-accent shrink-0 text-glow-accent">
            {Math.floor(progress)}%
          </span>
        </div>

        {/* Stage checklist */}
        <div className="sentinel-panel rounded p-5">
          <div className="font-mono text-xs text-sentinel-muted mb-4 tracking-widest">
            PIPELINE STATUS
          </div>
          <div className="space-y-2.5">
            {STAGES.map((stage, i) => {
              const Icon = stage.icon;
              const done = i < stageIndex;
              const active = i === stageIndex;
              return (
                <div
                  key={stage.label}
                  className={`flex items-center gap-3 font-mono text-xs transition-all duration-300 ${
                    done
                      ? "text-sentinel-accent"
                      : active
                      ? "text-sentinel-text"
                      : "text-sentinel-muted/40"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? "border-sentinel-accent bg-sentinel-accent/10"
                        : active
                        ? "border-sentinel-accent/50"
                        : "border-sentinel-border"
                    }`}
                  >
                    {done ? (
                      <span className="text-sentinel-accent text-[10px]">✓</span>
                    ) : active ? (
                      <Icon className="w-2.5 h-2.5 animate-pulse" />
                    ) : null}
                  </div>
                  <span>{stage.label}</span>
                  {active && (
                    <span className="ml-auto text-sentinel-accent/60 animate-pulse">···</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Console log */}
        {log.length > 0 && (
          <div className="sentinel-panel rounded p-3 font-mono text-xs space-y-1 max-h-28 overflow-y-auto">
            {log.map((entry, i) => (
              <div key={i} className="text-sentinel-accent/60">
                {entry}
              </div>
            ))}
          </div>
        )}

        {scanId && (
          <div className="text-center">
            <p className="font-mono text-xs text-sentinel-muted/40">
              SCAN ID: {scanId}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
