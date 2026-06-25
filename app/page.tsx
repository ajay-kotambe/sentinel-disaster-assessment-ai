"use client";

import { useState } from "react";
import { Shield, Zap, Eye, ChevronRight, Activity, Lock, Cpu, ArrowLeft } from "lucide-react";
import BeforeAfterUploader from "@/components/BeforeAfterUploader";

export default function HomePage() {
  const [showUploader, setShowUploader] = useState(false);

  return (
    <main className="min-h-screen grid-overlay relative overflow-x-hidden">
      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-sentinel-border/50">
        <button onClick={() => setShowUploader(false)} className="flex items-center gap-3 group">
          <div className="relative">
            <Shield className="w-7 h-7 text-sentinel-accent group-hover:opacity-80 transition-opacity" strokeWidth={1.5} />
            <div className="absolute inset-0 blur-md bg-sentinel-accent/30 rounded-full" />
          </div>
          <span className="font-display text-2xl tracking-[0.2em] text-sentinel-accent text-glow-accent">
            SENTINEL
          </span>
        </button>

        <div className="hidden md:flex items-center gap-5 font-mono text-xs text-sentinel-muted">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sentinel-accent animate-pulse" />
            SYSTEM ONLINE
          </span>
          <span className="border border-sentinel-border/60 px-2.5 py-1 rounded text-sentinel-muted/70">
            v2.4.1
          </span>
          <span className="flex items-center gap-1.5 border border-sentinel-border/60 px-2.5 py-1 rounded text-sentinel-muted/70">
            <Lock className="w-3 h-3" /> SECURE
          </span>
        </div>
      </header>

      {/* Landing */}
      {!showUploader ? (
        <section className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-73px)] px-6 text-center">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            {[600, 420, 260].map((size, i) => (
              <div key={i} className="absolute rounded-full border border-sentinel-accent/[0.04]"
                style={{ width: size, height: size }} />
            ))}
          </div>

          <div className="animate-fade-in-up opacity-0 mb-8"
            style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}>
            <span className="inline-flex items-center gap-2 border border-sentinel-accent/30 bg-sentinel-accent/5 text-sentinel-accent font-mono text-xs px-4 py-2 rounded-full">
              <Activity className="w-3 h-3" />
              AI-POWERED DAMAGE DETECTION ENGINE
            </span>
          </div>

          <h1 className="animate-fade-in-up opacity-0 font-display leading-none mb-4"
            style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
            <span className="block text-7xl md:text-9xl tracking-[0.12em] text-sentinel-text">DAMAGE</span>
            <span className="block text-7xl md:text-9xl tracking-[0.12em] text-sentinel-accent text-glow-accent">SCAN</span>
          </h1>

          <p className="animate-fade-in-up opacity-0 font-body text-sentinel-muted text-lg md:text-xl max-w-xl mb-5 leading-relaxed"
            style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}>
            Upload a <strong className="text-sentinel-text">before</strong> and{" "}
            <strong className="text-sentinel-text">after</strong> image to get a full
            AI-powered damage comparison — bounding boxes, heatmaps, and a side-by-side delta report.
          </p>

          <div className="animate-fade-in-up opacity-0 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-xs text-sentinel-muted/60 mb-12"
            style={{ animationDelay: "0.35s", animationFillMode: "forwards" }}>
            {["ResNet-50 CNN", "Grad-CAM Heatmaps", "Before/After Delta", "5-Class Severity"].map((t, i, arr) => (
              <span key={t} className="flex items-center gap-4">
                {t}
                {i < arr.length - 1 && <span className="w-1 h-1 rounded-full bg-sentinel-muted/40" />}
              </span>
            ))}
          </div>

          <div className="animate-fade-in-up opacity-0"
            style={{ animationDelay: "0.45s", animationFillMode: "forwards" }}>
            <button onClick={() => setShowUploader(true)}
              className="group relative inline-flex items-center gap-3 bg-sentinel-accent text-sentinel-bg font-display tracking-widest text-xl px-10 py-4 rounded transition-all duration-300 hover:bg-sentinel-accentDim glow-accent">
              <Zap className="w-5 h-5" />
              INITIATE COMPARISON
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <p className="mt-4 font-mono text-xs text-sentinel-muted">
              Upload 2 images (before &amp; after) · JPG · PNG · WebP · Max 10 MB each
            </p>
          </div>

          <div className="animate-fade-in-up opacity-0 mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl"
            style={{ animationDelay: "0.55s", animationFillMode: "forwards" }}>
            {[
              { icon: Eye,      label: "DAMAGE DETECTION",  desc: "Identifies cracks, deformation, spalling, and corrosion with pixel-level precision on both images." },
              { icon: Cpu,      label: "AI INFERENCE",      desc: "ResNet-50 CNN with Grad-CAM heatmap — runs independently on before and after images." },
              { icon: Activity, label: "DELTA COMPARISON",  desc: "Side-by-side report showing exactly what changed: area affected, severity shift, new damage regions." },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="sentinel-panel rounded p-5 text-left relative hover:border-sentinel-accent/20 transition-colors">
                <div className="absolute top-2.5 left-2.5 w-4 h-4 border-t border-l border-sentinel-accent/30" />
                <div className="absolute bottom-2.5 right-2.5 w-4 h-4 border-b border-r border-sentinel-accent/30" />
                <Icon className="w-5 h-5 text-sentinel-accent mb-3" strokeWidth={1.5} />
                <div className="font-mono text-xs text-sentinel-accent tracking-widest mb-2">{label}</div>
                <p className="text-sentinel-muted text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* Upload section */
        <section className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-73px)] px-6 py-12">
          <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
              <button onClick={() => setShowUploader(false)}
                className="inline-flex items-center gap-2 font-mono text-xs text-sentinel-muted hover:text-sentinel-accent transition-colors mb-6">
                <ArrowLeft className="w-3 h-3" /> BACK
              </button>
              <h2 className="font-display text-4xl md:text-5xl tracking-widest text-sentinel-accent text-glow-accent mb-2">
                UPLOAD TARGETS
              </h2>
              <p className="font-mono text-xs text-sentinel-muted">
                UPLOAD BEFORE &amp; AFTER IMAGES — COMPARISON ENGINE READY
              </p>
            </div>
            <BeforeAfterUploader />
          </div>
        </section>
      )}
    </main>
  );
}
