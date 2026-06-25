"use client";

import { AlertTriangle, AlertCircle, Info, CheckCircle } from "lucide-react";
import { DamageRegion, DamageLevel } from "@/lib/types";

interface ResultCardProps {
  region: DamageRegion;
  index: number;
}

function getSeverityConfig(severity: DamageLevel) {
  switch (severity) {
    case "CRITICAL":
      return {
        color: "text-red-400",
        border: "border-red-500/30",
        bg: "bg-red-500/5",
        icon: AlertCircle,
        glow: "shadow-red-500/10",
      };
    case "HIGH":
      return {
        color: "text-sentinel-danger",
        border: "border-sentinel-danger/30",
        bg: "bg-sentinel-danger/5",
        icon: AlertTriangle,
        glow: "shadow-red-400/10",
      };
    case "MEDIUM":
      return {
        color: "text-yellow-400",
        border: "border-yellow-500/30",
        bg: "bg-yellow-500/5",
        icon: AlertTriangle,
        glow: "shadow-yellow-400/10",
      };
    case "LOW":
      return {
        color: "text-sentinel-accent",
        border: "border-sentinel-accent/30",
        bg: "bg-sentinel-accent/5",
        icon: Info,
        glow: "shadow-green-400/10",
      };
    default:
      return {
        color: "text-sentinel-muted",
        border: "border-sentinel-border",
        bg: "bg-sentinel-panel",
        icon: CheckCircle,
        glow: "",
      };
  }
}

export default function ResultCard({ region, index }: ResultCardProps) {
  const config = getSeverityConfig(region.severity);
  const Icon = config.icon;

  return (
    <div
      className={`
        rounded border p-4 transition-all duration-300
        animate-fade-in-up opacity-0
        ${config.border} ${config.bg}
      `}
      style={{ animationDelay: `${index * 0.1 + 0.3}s` }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className={`w-4 h-4 shrink-0 ${config.color}`} />
          <span className="font-mono text-xs font-medium text-sentinel-text truncate">
            {region.type.toUpperCase()}
          </span>
        </div>
        <span
          className={`font-mono text-xs px-2 py-0.5 rounded border shrink-0 ${config.color} ${config.border}`}
        >
          {region.severity}
        </span>
      </div>

      {/* Description */}
      <p className="text-sentinel-muted text-xs leading-relaxed mb-3">
        {region.description}
      </p>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="font-mono text-xs text-sentinel-muted/60 mb-1">CONFIDENCE</div>
          <div className="w-full h-1 bg-sentinel-border rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full`}
              style={{
                width: `${region.confidence * 100}%`,
                backgroundColor:
                  region.severity === "HIGH" || region.severity === "CRITICAL"
                    ? "#FF3A3A"
                    : region.severity === "MEDIUM"
                    ? "#FFB800"
                    : "#00FFB2",
              }}
            />
          </div>
          <div className={`font-mono text-xs mt-1 ${config.color}`}>
            {(region.confidence * 100).toFixed(1)}%
          </div>
        </div>

        <div>
          <div className="font-mono text-xs text-sentinel-muted/60 mb-1">AREA</div>
          <div className="w-full h-1 bg-sentinel-border rounded-full overflow-hidden">
            <div
              className="h-full bg-sentinel-muted rounded-full"
              style={{ width: `${Math.min(region.area, 100)}%` }}
            />
          </div>
          <div className="font-mono text-xs text-sentinel-muted mt-1">
            {region.area.toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
}
