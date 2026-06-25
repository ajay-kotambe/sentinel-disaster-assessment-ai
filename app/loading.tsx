import { Shield } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="relative w-12 h-12 mx-auto">
          <Shield
            className="w-12 h-12 text-sentinel-accent/30"
            strokeWidth={1}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-sentinel-accent border-t-transparent animate-spin" />
          </div>
        </div>
        <p className="font-mono text-xs text-sentinel-muted animate-pulse">
          LOADING…
        </p>
      </div>
    </div>
  );
}
