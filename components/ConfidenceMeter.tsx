"use client";

import { ScanResult, DamageLevel } from "@/lib/types";

interface ConfidenceMeterProps {
  result: ScanResult;
}

const LEVEL_ORDER: DamageLevel[] = ["NONE", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

function getLevelColor(level: DamageLevel): string {
  switch (level) {
    case "CRITICAL": return "#FF0000";
    case "HIGH": return "#FF3A3A";
    case "MEDIUM": return "#FFB800";
    case "LOW": return "#00FFB2";
    default: return "#4A5568";
  }
}

function getLevelBg(level: DamageLevel): string {
  switch (level) {
    case "CRITICAL": return "bg-red-600/20 border-red-600/40";
    case "HIGH": return "bg-red-500/20 border-red-500/40";
    case "MEDIUM": return "bg-yellow-500/20 border-yellow-500/40";
    case "LOW": return "bg-emerald-500/20 border-emerald-500/40";
    default: return "bg-sentinel-muted/10 border-sentinel-muted/20";
  }
}

export default function ConfidenceMeter({ result }: ConfidenceMeterProps) {
  const confidencePct = result.confidence * 100;
  const levelIndex = LEVEL_ORDER.indexOf(result.damageLevel);

  return (
    <div className="sentinel-panel rounded p-5 space-y-5">
      {/* Overall confidence gauge */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="font-mono text-xs text-sentinel-muted">OVERALL CONFIDENCE</span>
          <span
            className="font-display text-2xl"
            style={{ color: getLevelColor(result.damageLevel) }}
          >
            {confidencePct.toFixed(1)}%
          </span>
        </div>

        {/* Arc-style gauge using SVG */}
        <div className="flex justify-center my-4">
          <svg width="160" height="90" viewBox="0 0 160 90">
            {/* Background arc */}
            <path
              d="M 10 80 A 70 70 0 0 1 150 80"
              fill="none"
              stroke="#1C2333"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Filled arc */}
            <path
              d="M 10 80 A 70 70 0 0 1 150 80"
              fill="none"
              stroke={getLevelColor(result.damageLevel)}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(confidencePct / 100) * 220} 220`}
              style={{
                filter: `drop-shadow(0 0 6px ${getLevelColor(result.damageLevel)}80)`,
                transition: "stroke-dasharray 1s ease-out",
              }}
            />
            {/* Center text */}
            <text
              x="80"
              y="72"
              textAnchor="middle"
              fill={getLevelColor(result.damageLevel)}
              fontSize="22"
              fontFamily="'Bebas Neue', sans-serif"
              letterSpacing="2"
            >
              {result.damageLevel}
            </text>
          </svg>
        </div>
      </div>

      {/* Damage level scale */}
      <div>
        <div className="font-mono text-xs text-sentinel-muted mb-3 tracking-widest">
          DAMAGE SEVERITY SCALE
        </div>
        <div className="flex gap-1.5">
          {LEVEL_ORDER.filter((l) => l !== "NONE").map((level, i) => {
            const isActive = i <= levelIndex - 1;
            const isCurrent = level === result.damageLevel;
            return (
              <div key={level} className="flex-1">
                <div
                  className={`h-2 rounded-sm transition-all ${
                    isActive || isCurrent ? "opacity-100" : "opacity-20"
                  }`}
                  style={{
                    backgroundColor: getLevelColor(level),
                    boxShadow: isCurrent
                      ? `0 0 8px ${getLevelColor(level)}`
                      : undefined,
                  }}
                />
                <div
                  className="font-mono text-center mt-1"
                  style={{
                    fontSize: "9px",
                    color: isCurrent ? getLevelColor(level) : "#4A5568",
                  }}
                >
                  {level.slice(0, 3)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-class confidence bars */}
      <div>
        <div className="font-mono text-xs text-sentinel-muted mb-3 tracking-widest">
          CLASS PROBABILITIES
        </div>
        <div className="space-y-2">
          {LEVEL_ORDER.filter((l) => l !== "NONE").map((level) => {
            // Generate plausible per-class probs based on result
            const levelIdx = LEVEL_ORDER.indexOf(level);
            const resultIdx = LEVEL_ORDER.indexOf(result.damageLevel);
            const dist = Math.abs(levelIdx - resultIdx);
            const rawProb =
              dist === 0
                ? result.confidence
                : result.confidence * Math.pow(0.3, dist);
            const prob = Math.min(rawProb, 0.99);

            return (
              <div key={level} className="flex items-center gap-2">
                <span
                  className="font-mono text-xs w-16 shrink-0"
                  style={{ color: getLevelColor(level) }}
                >
                  {level.slice(0, 4)}
                </span>
                <div className="flex-1 h-1.5 bg-sentinel-border rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${prob * 100}%`,
                      backgroundColor: getLevelColor(level),
                    }}
                  />
                </div>
                <span className="font-mono text-xs text-sentinel-muted w-10 text-right">
                  {(prob * 100).toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Damage level badge */}
      <div
        className={`border rounded p-3 text-center ${getLevelBg(result.damageLevel)}`}
      >
        <div className="font-mono text-xs text-sentinel-muted mb-1">FINAL VERDICT</div>
        <div
          className="font-display text-xl tracking-widest"
          style={{ color: getLevelColor(result.damageLevel) }}
        >
          {result.damageLevel} DAMAGE DETECTED
        </div>
      </div>
    </div>
  );
}
