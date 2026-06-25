"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error("[SENTINEL] App error:", error);
  }, [error]);

  return (
    <div className="min-h-screen grid-overlay flex items-center justify-center px-6">
      <div className="sentinel-panel rounded p-10 max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full border border-sentinel-danger/40 bg-sentinel-danger/5 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-sentinel-danger" />
          </div>
        </div>

        <div>
          <h1 className="font-display text-3xl tracking-widest text-sentinel-danger mb-2">
            SYSTEM ERROR
          </h1>
          <p className="font-mono text-xs text-sentinel-muted mb-1">
            An unexpected error occurred
          </p>
          {error.digest && (
            <p className="font-mono text-xs text-sentinel-muted/50">
              Digest: {error.digest}
            </p>
          )}
        </div>

        <div className="bg-sentinel-danger/5 border border-sentinel-danger/20 rounded p-4">
          <p className="font-mono text-xs text-sentinel-danger/80 break-all">
            {error.message || "Unknown error"}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={reset}
            className="flex-1 bg-sentinel-accent text-sentinel-bg font-display tracking-widest py-3 rounded hover:bg-sentinel-accentDim transition-colors"
          >
            RETRY
          </button>
          <button
            onClick={() => router.push("/")}
            className="flex-1 border border-sentinel-border font-mono text-xs text-sentinel-muted py-3 rounded hover:border-sentinel-accent/30 hover:text-sentinel-accent transition-colors"
          >
            HOME
          </button>
        </div>
      </div>
    </div>
  );
}
