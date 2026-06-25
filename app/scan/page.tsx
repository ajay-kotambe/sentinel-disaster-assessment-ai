import { Suspense } from "react";
import ScanContent from "./ScanContent";

export default function ScanPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-sentinel-accent border-t-transparent animate-spin" />
        </div>
      }
    >
      <ScanContent />
    </Suspense>
  );
}
