"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import {
  Upload, ImageIcon, AlertCircle, Cpu, Eye, Activity, CheckCircle, ScanLine, ArrowRight,
} from "lucide-react";

const ALLOWED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png":  [".png"],
  "image/webp": [".webp"],
};
const MAX_SIZE = 10 * 1024 * 1024;

type SlotState = "idle" | "loaded" | "error";
interface ImageSlot {
  state: SlotState;
  file: File | null;
  preview: string | null;
  error: string | null;
}

// ── Single drop zone ─────────────────────────────────────────────────────────
function DropZone({
  slot, onFile, label, tag, accentColor,
}: {
  slot: ImageSlot;
  onFile: (f: File) => void;
  label: string;
  tag: string;
  accentColor: string;
}) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ALLOWED_TYPES,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    onDrop: (accepted) => { if (accepted[0]) onFile(accepted[0]); },
    onDropRejected: (r) => {
      const code = r[0]?.errors[0]?.code;
      const msg =
        code === "file-too-large"     ? "File too large — max 10 MB."
        : code === "file-invalid-type" ? "Invalid type — JPG, PNG or WebP only."
        :                                "File rejected — check format and size.";
      // pass a synthetic "error file" so caller can set error state
      const ef = new File([], "__error__");
      Object.assign(ef, { _errMsg: msg });
      onFile(ef);
    },
  });

  // ── Preview ────────────────────────────────────────────────────────────────
  if (slot.state === "loaded" && slot.preview) {
    return (
      <div className="relative rounded border overflow-hidden bg-sentinel-bg group"
        style={{ borderColor: accentColor + "50" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={slot.preview} alt={tag}
          className="w-full h-64 object-cover" />

        {/* tag badge */}
        <div className="absolute top-3 left-3 font-mono text-xs px-2.5 py-1 rounded-full border"
          style={{ background: accentColor + "20", borderColor: accentColor + "60", color: accentColor }}>
          ● {tag}
        </div>

        {/* ready badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 font-mono text-xs
          text-sentinel-accent bg-sentinel-bg/80 border border-sentinel-accent/30 px-2.5 py-1 rounded-full">
          <CheckCircle className="w-3 h-3" /> READY
        </div>

        {/* replace on hover */}
        <div {...getRootProps()}
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity
            cursor-pointer flex items-center justify-center"
          style={{ background: "rgba(7,11,15,0.8)" }}>
          <input {...getInputProps()} />
          <div className="text-center">
            <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: accentColor }} />
            <p className="font-mono text-xs" style={{ color: accentColor }}>CLICK TO REPLACE</p>
          </div>
        </div>

        {/* corner brackets */}
        {["top-0 left-0 border-t-2 border-l-2","top-0 right-0 border-t-2 border-r-2",
          "bottom-0 left-0 border-b-2 border-l-2","bottom-0 right-0 border-b-2 border-r-2"]
          .map((cls, i) => (
            <div key={i} className={`absolute w-5 h-5 ${cls}`}
              style={{ borderColor: accentColor }} />
          ))}
      </div>
    );
  }

  // ── Drop zone idle/error ───────────────────────────────────────────────────
  return (
    <div {...getRootProps()}
      className={`relative rounded border-2 border-dashed transition-all duration-300 cursor-pointer
        h-64 flex flex-col items-center justify-center p-6 text-center
        ${isDragActive
          ? "bg-sentinel-accent/5"
          : slot.state === "error"
          ? "border-sentinel-danger/50 bg-sentinel-danger/5 hover:border-sentinel-danger/70"
          : "border-sentinel-border bg-sentinel-panel hover:border-sentinel-accent/40"}`}
      style={isDragActive ? { borderColor: accentColor, boxShadow: `0 0 20px ${accentColor}30` } : {}}>
      <input {...getInputProps()} />

      {/* corner brackets */}
      {["top-3 left-3 border-t-2 border-l-2","top-3 right-3 border-t-2 border-r-2",
        "bottom-3 left-3 border-b-2 border-l-2","bottom-3 right-3 border-b-2 border-r-2"]
        .map((cls, i) => (
          <div key={i} className={`absolute w-5 h-5 ${cls} transition-colors`}
            style={{ borderColor: isDragActive ? accentColor : "rgba(255,255,255,0.08)" }} />
        ))}

      {isDragActive ? (
        <div className="space-y-3 animate-pulse">
          <div className="w-14 h-14 rounded-full border-2 flex items-center justify-center mx-auto"
            style={{ borderColor: accentColor }}>
            <Upload className="w-6 h-6" style={{ color: accentColor }} />
          </div>
          <p className="font-display text-2xl tracking-widest" style={{ color: accentColor }}>RELEASE</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1 rounded-full border mx-auto"
            style={{ background: accentColor + "15", borderColor: accentColor + "40", color: accentColor }}>
            {tag}
          </div>

          <div className={`w-16 h-16 rounded-full border flex items-center justify-center mx-auto
            ${slot.state === "error"
              ? "border-sentinel-danger/40 bg-sentinel-danger/5"
              : "border-sentinel-border bg-sentinel-bg"}`}>
            {slot.state === "error"
              ? <AlertCircle className="w-7 h-7 text-sentinel-danger" />
              : <ImageIcon className="w-7 h-7 text-sentinel-muted" strokeWidth={1} />}
          </div>

          <div>
            <p className="font-display text-xl tracking-widest text-sentinel-text mb-1">
              {slot.state === "error" ? "UPLOAD FAILED" : label}
            </p>
            <p className="font-mono text-xs text-sentinel-muted">DROP OR CLICK TO SELECT</p>
          </div>

          {slot.error && (
            <div className="bg-sentinel-danger/10 border border-sentinel-danger/30 rounded px-3 py-2 max-w-xs mx-auto">
              <p className="font-mono text-xs text-sentinel-danger">{slot.error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
const emptySlot = (): ImageSlot => ({ state: "idle", file: null, preview: null, error: null });

type UploadPhase = "idle" | "uploading" | "error";

export default function BeforeAfterUploader() {
  const router = useRouter();
  const [before, setBefore] = useState<ImageSlot>(emptySlot());
  const [after,  setAfter]  = useState<ImageSlot>(emptySlot());
  const [phase,  setPhase]  = useState<UploadPhase>("idle");
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const bothReady = before.state === "loaded" && after.state === "loaded";

  const handleFile = (which: "before" | "after") => (file: File) => {
    // synthetic rejection
    const errMsg = (file as File & { _errMsg?: string })._errMsg;
    if (errMsg) {
      const patch: ImageSlot = { state: "error", file: null, preview: null, error: errMsg };
      which === "before" ? setBefore(patch) : setAfter(patch);
      return;
    }
    const preview = URL.createObjectURL(file);
    const patch: ImageSlot = { state: "loaded", file, preview, error: null };
    which === "before" ? setBefore(patch) : setAfter(patch);
  };

  const handleScan = useCallback(async () => {
    if (!before.file || !after.file) return;
    setPhase("uploading");
    setProgress(0);
    setUploadError(null);

    const interval = setInterval(() =>
      setProgress((p) => Math.min(p + Math.random() * 10, 85)), 200);

    try {
      // Upload both images in parallel
      const upload = async (file: File) => {
        const form = new FormData();
        form.append("image", file);
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
        return data.scanId as string;
      };

      const [beforeId, afterId] = await Promise.all([
        upload(before.file),
        upload(after.file),
      ]);

      clearInterval(interval);
      setProgress(100);

      // Small delay so user sees 100%
      setTimeout(() => {
        router.push(`/results/compare?before=${beforeId}&after=${afterId}`);
      }, 350);
    } catch (err: unknown) {
      clearInterval(interval);
      setPhase("error");
      setProgress(0);
      setUploadError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    }
  }, [before.file, after.file, router]);

  // ── Uploading state ────────────────────────────────────────────────────────
  if (phase === "uploading") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          {[
            { slot: before, tag: "BEFORE", color: "#64B5F6" },
            { slot: after,  tag: "AFTER",  color: "#00FFB2" },
          ].map(({ slot, tag, color }) => (
            <div key={tag} className="relative rounded border overflow-hidden bg-sentinel-bg"
              style={{ borderColor: color + "40" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slot.preview!} alt={tag}
                className="w-full h-44 object-cover"
                style={{ filter: "brightness(0.4) saturate(0.3)" }} />

              {/* scan line */}
              <div className="absolute left-0 right-0 h-0.5 pointer-events-none"
                style={{
                  animation: "scanLine 1.6s linear infinite",
                  background: `linear-gradient(90deg,transparent,${color}CC 40%,${color} 50%,${color}CC 60%,transparent)`,
                  boxShadow: `0 0 10px ${color}80`,
                }} />

              {/* grid */}
              <div className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage: `linear-gradient(${color}30 1px,transparent 1px),linear-gradient(90deg,${color}30 1px,transparent 1px)`,
                  backgroundSize: "16px 16px",
                }} />

              <div className="absolute top-2 left-2 font-mono text-xs px-2 py-0.5 rounded border"
                style={{ background: color + "20", borderColor: color + "50", color }}>
                {tag}
              </div>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                <span className="font-mono text-xs px-2 py-0.5 rounded-full border animate-pulse whitespace-nowrap"
                  style={{ background: "rgba(7,11,15,0.8)", borderColor: color + "40", color }}>
                  UPLOADING
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="sentinel-panel rounded p-4">
          <div className="flex justify-between font-mono text-xs mb-2">
            <span className="text-sentinel-muted flex items-center gap-2">
              <ScanLine className="w-3 h-3 animate-spin" />
              UPLOADING &amp; ANALYSING BOTH IMAGES
            </span>
            <span className="text-sentinel-accent">{Math.floor(progress)}%</span>
          </div>
          <div className="w-full h-1.5 bg-sentinel-border rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(90deg,#64B5F6,#00FFB2)",
                boxShadow: "0 0 10px rgba(0,255,178,0.4)",
              }} />
          </div>
        </div>
      </div>
    );
  }

  // ── Default ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      {/* Drop zones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
        <DropZone slot={before} onFile={handleFile("before")}
          label="DROP BEFORE IMAGE" tag="BEFORE DAMAGE" accentColor="#64B5F6" />

        {/* centre arrow */}
        <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <div className="w-8 h-8 rounded-full border border-sentinel-border bg-sentinel-bg flex items-center justify-center">
            <ArrowRight className="w-4 h-4 text-sentinel-muted" />
          </div>
        </div>

        <DropZone slot={after} onFile={handleFile("after")}
          label="DROP AFTER IMAGE" tag="AFTER DAMAGE" accentColor="#00FFB2" />
      </div>

      {/* Status row */}
      <div className="flex items-center gap-3 font-mono text-xs text-sentinel-muted">
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full transition-colors ${before.state === "loaded" ? "bg-[#64B5F6]" : "bg-sentinel-border"}`} />
          <span className={before.state === "loaded" ? "text-[#64B5F6]" : ""}>
            BEFORE {before.state === "loaded" ? "✓" : "—"}
          </span>
        </div>
        <div className="h-px flex-1 bg-sentinel-border" />
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full transition-colors ${after.state === "loaded" ? "bg-sentinel-accent" : "bg-sentinel-border"}`} />
          <span className={after.state === "loaded" ? "text-sentinel-accent" : ""}>
            AFTER {after.state === "loaded" ? "✓" : "—"}
          </span>
        </div>
      </div>

      {/* Upload error */}
      {phase === "error" && uploadError && (
        <div className="bg-sentinel-danger/10 border border-sentinel-danger/30 rounded px-4 py-3">
          <p className="font-mono text-xs text-sentinel-danger">⚠ {uploadError}</p>
        </div>
      )}

      {/* CTA */}
      <button onClick={handleScan} disabled={!bothReady}
        className={`w-full flex items-center justify-center gap-2 font-display tracking-widest py-4 px-6 rounded transition-all duration-300
          ${bothReady
            ? "bg-sentinel-accent text-sentinel-bg hover:bg-sentinel-accentDim cursor-pointer"
            : "bg-sentinel-panel border border-sentinel-border text-sentinel-muted cursor-not-allowed opacity-60"}`}>
        <ScanLine className="w-5 h-5" />
        {bothReady ? "COMPARE & ANALYSE BOTH IMAGES" : "UPLOAD BOTH IMAGES TO BEGIN"}
      </button>

      {/* System info */}
      <div className="sentinel-panel rounded p-4">
        <div className="font-mono text-xs text-sentinel-muted space-y-2">
          {[
            { icon: Cpu,      label: "MODEL",      value: "ResNet-50 CNN" },
            { icon: Eye,      label: "ANALYSIS",   value: "Grad-CAM + BBox (×2)" },
            { icon: Activity, label: "COMPARISON", value: "Before vs After Delta" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex justify-between items-center">
              <span className="flex items-center gap-2"><Icon className="w-3 h-3" />{label}</span>
              <span className="text-sentinel-accent">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
