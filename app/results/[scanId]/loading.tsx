export default function ResultsLoading() {
  return (
    <div className="min-h-screen grid-overlay">
      {/* Header skeleton */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-sentinel-border/50">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-sentinel-border animate-pulse" />
          <div className="w-28 h-5 rounded bg-sentinel-border animate-pulse" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Title skeleton */}
        <div className="mb-8 space-y-2">
          <div className="w-48 h-4 rounded bg-sentinel-border animate-pulse" />
          <div className="w-72 h-8 rounded bg-sentinel-border animate-pulse" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Image skeleton */}
          <div className="lg:col-span-2 space-y-6">
            <div className="w-full h-80 rounded bg-sentinel-panel border border-sentinel-border animate-pulse" />
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded bg-sentinel-panel border border-sentinel-border animate-pulse"
                />
              ))}
            </div>
          </div>

          {/* Metrics skeleton */}
          <div className="space-y-4">
            <div className="h-72 rounded bg-sentinel-panel border border-sentinel-border animate-pulse" />
            <div className="h-48 rounded bg-sentinel-panel border border-sentinel-border animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
