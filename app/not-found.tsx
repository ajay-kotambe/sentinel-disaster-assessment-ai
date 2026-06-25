import Link from "next/link";
import { Shield } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen grid-overlay flex flex-col items-center justify-center px-6 text-center">
      <Shield className="w-10 h-10 text-sentinel-accent mb-6" strokeWidth={1.5} />
      <h1 className="font-display text-8xl tracking-widest text-sentinel-accent text-glow-accent mb-4">
        404
      </h1>
      <p className="font-display text-2xl tracking-widest text-sentinel-text mb-2">
        TARGET NOT FOUND
      </p>
      <p className="font-mono text-xs text-sentinel-muted mb-8">
        The requested scan or page does not exist
      </p>
      <Link
        href="/"
        className="bg-sentinel-accent text-sentinel-bg font-display tracking-widest px-8 py-3 rounded hover:bg-sentinel-accentDim transition-colors"
      >
        RETURN TO BASE
      </Link>
    </div>
  );
}
