"use client";

import { useEffect, useRef, useState } from "react";
import { BoundingBox, DamageLevel } from "@/lib/types";

interface DamageOverlayCanvasProps {
  imageUrl: string;
  boundingBoxes: BoundingBox[];
  heatmapData: number[][] | null;
  damageLevel: DamageLevel;
}

function getBBoxColor(confidence: number): string {
  if (confidence >= 0.8) return "#FF3A3A";
  if (confidence >= 0.6) return "#FFB800";
  return "#00FFB2";
}

export default function DamageOverlayCanvas({
  imageUrl,
  boundingBoxes,
  heatmapData,
  damageLevel,
}: DamageOverlayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showBoxes, setShowBoxes] = useState(true);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const draw = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !img.complete) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    // Draw base image
    ctx.drawImage(img, 0, 0);

    // Heatmap overlay
    if (showHeatmap && heatmapData && heatmapData.length > 0) {
      const heatCanvas = document.createElement("canvas");
      heatCanvas.width = heatmapData[0].length;
      heatCanvas.height = heatmapData.length;
      const heatCtx = heatCanvas.getContext("2d");
      if (heatCtx) {
        const imageData = heatCtx.createImageData(heatCanvas.width, heatCanvas.height);
        for (let y = 0; y < heatmapData.length; y++) {
          for (let x = 0; x < heatmapData[y].length; x++) {
            const val = heatmapData[y][x]; // 0–1
            const idx = (y * heatCanvas.width + x) * 4;
            imageData.data[idx] = Math.round(val * 255);       // R
            imageData.data[idx + 1] = Math.round((1 - val) * 100); // G
            imageData.data[idx + 2] = 0;                        // B
            imageData.data[idx + 3] = Math.round(val * 160);   // A
          }
        }
        heatCtx.putImageData(imageData, 0, 0);
        ctx.drawImage(heatCanvas, 0, 0, canvas.width, canvas.height);
      }
    }

    // Bounding boxes
    if (showBoxes && boundingBoxes.length > 0) {
      boundingBoxes.forEach((box) => {
        const x = box.x * canvas.width;
        const y = box.y * canvas.height;
        const w = box.width * canvas.width;
        const h = box.height * canvas.height;
        const color = getBBoxColor(box.confidence);

        ctx.save();

        // Filled background
        ctx.fillStyle = `${color}15`;
        ctx.fillRect(x, y, w, h);

        // Main border
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.strokeRect(x, y, w, h);
        ctx.shadowBlur = 0;

        // Corner accents
        const cs = 12;
        ctx.lineWidth = 3;
        // TL
        ctx.beginPath(); ctx.moveTo(x, y + cs); ctx.lineTo(x, y); ctx.lineTo(x + cs, y); ctx.stroke();
        // TR
        ctx.beginPath(); ctx.moveTo(x + w - cs, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + cs); ctx.stroke();
        // BL
        ctx.beginPath(); ctx.moveTo(x, y + h - cs); ctx.lineTo(x, y + h); ctx.lineTo(x + cs, y + h); ctx.stroke();
        // BR
        ctx.beginPath(); ctx.moveTo(x + w - cs, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - cs); ctx.stroke();

        // Label
        const label = `${box.label.toUpperCase()} ${(box.confidence * 100).toFixed(0)}%`;
        ctx.font = "bold 11px 'JetBrains Mono', monospace";
        const textWidth = ctx.measureText(label).width;
        ctx.fillStyle = color;
        ctx.fillRect(x, y - 20, textWidth + 10, 20);
        ctx.fillStyle = "#070B0F";
        ctx.fillText(label, x + 5, y - 6);

        ctx.restore();
      });
    }

    setLoaded(true);
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      draw();
    };
    img.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    if (imgRef.current?.complete) draw();
  }, [showBoxes, showHeatmap]);

  return (
    <div className="space-y-3">
      {/* Toggle controls */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setShowBoxes((v) => !v)}
          className={`font-mono text-xs px-3 py-1.5 rounded border transition-colors ${
            showBoxes
              ? "border-sentinel-accent text-sentinel-accent bg-sentinel-accent/10"
              : "border-sentinel-border text-sentinel-muted hover:border-sentinel-accent/30"
          }`}
        >
          BOUNDING BOXES {showBoxes ? "ON" : "OFF"}
        </button>
        {heatmapData && (
          <button
            onClick={() => setShowHeatmap((v) => !v)}
            className={`font-mono text-xs px-3 py-1.5 rounded border transition-colors ${
              showHeatmap
                ? "border-yellow-500 text-yellow-400 bg-yellow-500/10"
                : "border-sentinel-border text-sentinel-muted hover:border-yellow-500/30"
            }`}
          >
            HEATMAP {showHeatmap ? "ON" : "OFF"}
          </button>
        )}
        <span className="ml-auto font-mono text-xs text-sentinel-muted flex items-center">
          {boundingBoxes.length} REGION{boundingBoxes.length !== 1 ? "S" : ""} DETECTED
        </span>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="relative rounded border border-sentinel-border overflow-hidden bg-sentinel-bg"
      >
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-sentinel-panel z-10">
            <div className="w-8 h-8 border-2 border-sentinel-accent border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="w-full h-auto block"
          style={{ maxHeight: "500px", objectFit: "contain" }}
        />

        {/* Overlay: no damage */}
        {loaded && boundingBoxes.length === 0 && damageLevel === "NONE" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-sentinel-bg/80 border border-sentinel-accent/30 rounded px-6 py-3 text-center">
              <div className="font-display text-xl tracking-widest text-sentinel-accent mb-1">
                NO DAMAGE DETECTED
              </div>
              <div className="font-mono text-xs text-sentinel-muted">
                Structure appears intact
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      {boundingBoxes.length > 0 && (
        <div className="flex gap-4 flex-wrap">
          {[
            { label: "HIGH CONF (≥80%)", color: "#FF3A3A" },
            { label: "MED CONF (60–79%)", color: "#FFB800" },
            { label: "LOW CONF (<60%)", color: "#00FFB2" },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-sm border"
                style={{ borderColor: color, backgroundColor: `${color}20` }}
              />
              <span className="font-mono text-xs text-sentinel-muted">{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
