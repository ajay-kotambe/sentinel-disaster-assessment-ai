"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { Upload, ImageIcon, AlertCircle, Cpu, Eye, Activity } from "lucide-react";

const ALLOWED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

type State = "idle" | "uploading" | "error";

export default function ImageUploader() {
  const router = useRouter();
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const processFile = useCallback(
    async (file: File) => {
      setError(null);
      setPreview(URL.createObjectURL(file));
      setState("uploading");
      setUploadProgress(0);

      // Fake upload progress for UX
      const progressInterval = setInterval(() => {
        setUploadProgress((p) => Math.min(p + Math.random() * 15, 85));
      }, 200);

      try {
        const form = new FormData();
        form.append("image", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: form,
        });

        clearInterval(progressInterval);
        setUploadProgress(100);

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || `Upload failed (${res.status})`);
        }

        // Navigate to dedicated scan/loading page
        router.push(`/scan?id=${data.scanId}`);
      } catch (err: unknown) {
        clearInterval(progressInterval);
        setState("error");
        setPreview(null);
        setUploadProgress(0);
        setError(
          err instanceof Error ? err.message : "Upload failed. Please try again."
        );
      }
    },
    [router]
  );

  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted[0]) processFile(accepted[0]);
    },
    [processFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ALLOWED_TYPES,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled: state === "uploading",
    onDropRejected: (rejections) => {
      const code = rejections[0]?.errors[0]?.code;
      if (code === "file-too-large")
        setError("File too large — maximum size is 10 MB.");
      else if (code === "file-invalid-type")
        setError("Invalid file type — please upload a JPG, PNG, or WebP image.");
      else setError("File rejected — check format and size then try again.");
      setState("error");
    },
  });

  // ── Uploading state ─────────────────────────────────────────────────────────
  if (state === "uploading" && preview) {
    return (
      <div className="space-y-4">
        <div className="relative rounded border border-sentinel-accent/40 overflow-hidden bg-sentinel-bg">
          {/* Dimmed preview */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Uploading"
            className="w-full max-h-64 object-cover"
            style={{ filter: "brightness(0.5) saturate(0.4)" }}
          />

          {/* Scan-line sweep */}
          <div
            className="absolute left-0 right-0 h-0.5 pointer-events-none"
            style={{
              animation: "scanLine 1.4s linear infinite",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(0,255,178,0.8) 40%, rgba(0,255,178,1) 50%, rgba(0,255,178,0.8) 60%, transparent 100%)",
              boxShadow: "0 0 12px rgba(0,255,178,0.7)",
            }}
          />

          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,255,178,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,178,0.2) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          {/* Corner brackets */}
          {["top-3 left-3 border-t-2 border-l-2", "top-3 right-3 border-t-2 border-r-2",
            "bottom-3 left-3 border-b-2 border-l-2", "bottom-3 right-3 border-b-2 border-r-2"]
            .map((cls, i) => (
              <div key={i} className={`absolute w-5 h-5 border-sentinel-accent ${cls}`} />
            ))}

          {/* Uploading label */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2">
            <span className="font-mono text-xs text-sentinel-accent bg-sentinel-bg/80 border border-sentinel-accent/30 px-3 py-1 rounded-full animate-pulse">
              ● UPLOADING
            </span>
          </div>
        </div>

        {/* Progress */}
        <div className="sentinel-panel rounded p-4">
          <div className="flex justify-between font-mono text-xs mb-2">
            <span className="text-sentinel-muted">SENDING TO ANALYSIS ENGINE</span>
            <span className="text-sentinel-accent">{Math.floor(uploadProgress)}%</span>
          </div>
          <div className="w-full h-1.5 bg-sentinel-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${uploadProgress}%`,
                background: "linear-gradient(90deg, #00CC8E, #00FFB2)",
                boxShadow: "0 0 8px rgba(0,255,178,0.5)",
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── Idle / Error state ──────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`
          relative rounded border-2 border-dashed transition-all duration-300 cursor-pointer
          min-h-[300px] flex flex-col items-center justify-center p-8 text-center
          ${isDragActive
            ? "border-sentinel-accent bg-sentinel-accent/5 glow-accent animate-border-pulse"
            : state === "error"
            ? "border-sentinel-danger/50 bg-sentinel-danger/5 hover:border-sentinel-danger/60"
            : "border-sentinel-border bg-sentinel-panel hover:border-sentinel-accent/40"
          }
        `}
      >
        <input {...getInputProps()} />

        {/* Corner brackets */}
        {["top-3 left-3 border-t-2 border-l-2", "top-3 right-3 border-t-2 border-r-2",
          "bottom-3 left-3 border-b-2 border-l-2", "bottom-3 right-3 border-b-2 border-r-2"]
          .map((cls, i) => (
            <div
              key={i}
              className={`absolute w-5 h-5 border-sentinel-accent/40 ${cls} transition-colors ${isDragActive ? "border-sentinel-accent" : ""}`}
            />
          ))}

        {isDragActive ? (
          <div className="animate-fade-in space-y-4">
            <div className="w-16 h-16 rounded-full border-2 border-sentinel-accent flex items-center justify-center mx-auto glow-accent">
              <Upload className="w-7 h-7 text-sentinel-accent" />
            </div>
            <p className="font-display text-3xl tracking-widest text-sentinel-accent text-glow-accent">
              RELEASE TO SCAN
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Icon */}
            <div
              className={`w-20 h-20 rounded-full border flex items-center justify-center mx-auto transition-colors ${
                state === "error"
                  ? "border-sentinel-danger/40 bg-sentinel-danger/5"
                  : "border-sentinel-border bg-sentinel-bg"
              }`}
            >
              {state === "error" ? (
                <AlertCircle className="w-9 h-9 text-sentinel-danger" />
              ) : (
                <ImageIcon className="w-9 h-9 text-sentinel-muted" strokeWidth={1} />
              )}
            </div>

            <div>
              <p className="font-display text-3xl tracking-widest text-sentinel-text mb-1">
                {state === "error" ? "UPLOAD FAILED" : "DROP IMAGE HERE"}
              </p>
              <p className="font-mono text-xs text-sentinel-muted">
                OR CLICK TO SELECT A FILE
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-sentinel-danger/10 border border-sentinel-danger/30 rounded px-4 py-3 max-w-sm mx-auto">
                <p className="font-mono text-xs text-sentinel-danger">{error}</p>
              </div>
            )}

            {/* Format badges */}
            <div className="flex flex-wrap gap-2 justify-center">
              {["JPG", "PNG", "WebP", "MAX 10 MB"].map((f) => (
                <span
                  key={f}
                  className="font-mono text-xs border border-sentinel-border text-sentinel-muted px-2.5 py-1 rounded"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fallback file input button */}
      <label className="block cursor-pointer">
        <input
          type="file"
          className="sr-only"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) processFile(file);
          }}
          disabled={state === "uploading"}
        />
        <span className="flex items-center justify-center gap-2 w-full border border-sentinel-border text-sentinel-muted font-mono text-xs py-3 rounded hover:border-sentinel-accent/30 hover:text-sentinel-accent transition-colors">
          <Upload className="w-4 h-4" />
          SELECT FROM DEVICE
        </span>
      </label>

      {/* System info panel */}
      <div className="sentinel-panel rounded p-4">
        <div className="font-mono text-xs text-sentinel-muted space-y-2">
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-2">
              <Cpu className="w-3 h-3" /> MODEL
            </span>
            <span className="text-sentinel-accent">ResNet-50 CNN</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-2">
              <Eye className="w-3 h-3" /> ANALYSIS
            </span>
            <span className="text-sentinel-accent">Grad-CAM + BBox</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-2">
              <Activity className="w-3 h-3" /> AVG. SCAN TIME
            </span>
            <span className="text-sentinel-accent">~2–4 seconds</span>
          </div>
        </div>
      </div>
    </div>
  );
}
