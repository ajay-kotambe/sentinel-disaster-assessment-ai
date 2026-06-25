"use client";

import { useState, useEffect } from "react";
import { Shield, Cpu, Eye, Activity, Lock } from "lucide-react";

interface ScanProgressLoaderProps {
  imagePreview: string;
}

const STAGES = [
  { label: "INITIALIZING NEURAL NETWORK", icon: Cpu, duration: 600 },
  { label: "PREPROCESSING IMAGE", icon: Eye, duration: 700 },
  { label: "RUNNING CNN INFERENCE", icon: Cpu, duration: 1200 },
  { label: "GENERATING HEATMAP", icon: Activity, duration: 800 },
  { label: "DETECTING DAMAGE REGIONS", icon: Eye, duration: 700 },
  { label: "COMPUTING CONFIDENCE SCORES", icon: Shield, duration: 600 },
  { label: "FINALIZING ANALYSIS", icon: Lock, duration: 400 },
];

export default function ScanProgressLoader({ imagePreview }: ScanProgressLoaderProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [scanLineY, setScanLineY] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  // Scan line animation
  useEffect(() => {
    const interval = setInterval(() => {
      setScanLineY((y) => (y >= 100 ? 0 : y + 0.8));
    }, 16);
    return () => clearInterval(interval);
  }, []);

  // Progress simulation through stages
  useEffect(() => {
    let elapsed = 0;
    const totalDuration = STAGES.reduce((sum, s) => sum + s.duration, 0);
    let stageElapsed = 0;
    let currentStage = 0;

    const tick = setInterval(() => {
      elapsed += 50;
      stageElapsed += 50;

      const overallProgress = Math.min((elapsed / totalDuration) * 100, 99);
      setProgress(overallProgress);

      if (stageElapsed >= STAGES[currentStage].duration && currentStage < STAGES.length - 1) {
        stageElapsed = 0;
        currentStage += 1;
        setStageIndex(currentStage);
        setLog((prev) => [
          ...prev,
          `[${new Date().toISOString().split("T")[1].split(".")[0]}] ${STAGES[currentStage - 1].label} — OK`,
        ]);
      }
    }, 50);

    return () => clearInterval(tick);
  }, []);

  const currentStage = STAGES[stageIndex];
  const Icon = currentStage.icon;

  return (
    <div className="space-y-4">
      {/* Image with scan overlay */}
      <div className="relative rounded border border-sentinel-accent/30 overflow-hidden bg-sentinel-bg">
        {/* Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imagePreview}
          alt="Scanning target"
          className="w-full object-cover max-h-[300px]"
          style={{ filter: "brightness(0.6) saturate(0.5)" }}
        />

        {/* Green tint overlay */}
        <div className="absolute inset-0 bg-sentinel-accent/5 mix-blend-screen" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,255,178,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,178,0.15) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        {/* Animated scan line */}
        <div
          className="absolute left-0 right-0 h-0.5 pointer-events-none transition-none"
          style={{
            top: `${scanLineY}%`,
            background:
              "linear-gradient(90deg, transparent, rgba(0,255,178,0.8) 20%, rgba(0,255,178,1) 50%, rgba(0,255,178,0.8) 80%, transparent)",
            boxShadow: "0 0 12px rgba(0,255,178,0.6), 0 0 30px rgba(0,255,178,0.2)",
          }}
        />

        {/* Corner brackets */}
        <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-sentinel-accent" />
        <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-sentinel-accent" />
        <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-sentinel-accent" />
        <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-sentinel-accent" />

        {/* SCANNING label */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2">
          <span className="font-mono text-xs text-sentinel-accent tracking-widest bg-sentinel-bg/80 px-3 py-1 rounded-full border border-sentinel-accent/30 animate-pulse">
            ● ANALYZING
          </span>
        </div>

        {/* Progress % overlay */}
        <div className="absolute bottom-4 right-4">
          <span className="font-display text-3xl text-sentinel-accent text-glow-accent">
            {Math.floor(progress)}%
          </span>
        </div>
      </div>

      {/* Current stage */}
      <div className="sentinel-panel rounded p-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded border border-sentinel-accent/30 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-sentinel-accent animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-xs text-sentinel-accent mb-1 truncate">
            {currentStage.label}
          </div>
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-sentinel-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, #00CC8E, #00FFB2)",
                boxShadow: "0 0 8px rgba(0,255,178,0.5)",
              }}
            />
          </div>
        </div>
        <span className="font-mono text-xs text-sentinel-muted shrink-0">
          {stageIndex + 1}/{STAGES.length}
        </span>
      </div>

      {/* Stages list */}
      <div className="sentinel-panel rounded p-4">
        <div className="font-mono text-xs text-sentinel-muted mb-3 tracking-widest">
          PIPELINE STATUS
        </div>
        <div className="space-y-2">
          {STAGES.map((stage, i) => {
            const StageIcon = stage.icon;
            const done = i < stageIndex;
            const active = i === stageIndex;
            return (
              <div
                key={stage.label}
                className={`flex items-center gap-2 font-mono text-xs transition-colors ${
                  done
                    ? "text-sentinel-accent"
                    : active
                    ? "text-sentinel-text"
                    : "text-sentinel-muted/40"
                }`}
              >
                <StageIcon className={`w-3 h-3 shrink-0 ${active ? "animate-pulse" : ""}`} />
                <span>{stage.label}</span>
                {done && <span className="ml-auto text-sentinel-accent">✓</span>}
                {active && (
                  <span className="ml-auto text-sentinel-accent animate-pulse">...</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Console log */}
      {log.length > 0 && (
        <div className="sentinel-panel rounded p-3 font-mono text-xs text-sentinel-muted space-y-1 max-h-24 overflow-y-auto">
          {log.map((entry, i) => (
            <div key={i} className="text-sentinel-accent/70">
              {entry}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
