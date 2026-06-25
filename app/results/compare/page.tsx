import { Suspense } from "react";
import CompareContent from "./CompareContent";

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-2 border-sentinel-accent border-t-transparent animate-spin" />
      </div>
    }>
      <CompareContent />
    </Suspense>
  );
}
