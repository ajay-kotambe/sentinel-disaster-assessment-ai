export type DamageLevel = "NONE" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  label: string;
}

export interface DamageRegion {
  id: string;
  type: string;
  severity: DamageLevel;
  confidence: number;
  description: string;
  area: number;
}

export interface ScanResult {
  scanId: string;
  imageUrl: string;
  damageLevel: DamageLevel;
  confidence: number;
  boundingBoxes: BoundingBox[];
  heatmapData: number[][] | null;
  detectedRegions: DamageRegion[];
  affectedArea: number;
  processingTime: number;
  recommendation: string;
  timestamp: string;
}

export interface UploadResponse {
  scanId: string;
  status: "processing" | "complete" | "error";
  message: string;
}

export interface ScanProgress {
  stage: string;
  progress: number;
  message: string;
}

// Before/After comparison types
export interface CompareResult {
  beforeScanId: string;
  afterScanId: string;
  before: ScanResult;
  after: ScanResult;
}
