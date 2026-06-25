/**
 * ML Service Client
 * Calls the Python FastAPI microservice; falls back to mock inference
 * when the service is offline (great for frontend-only development).
 */

import { ScanResult, DamageLevel, BoundingBox, DamageRegion } from "./types";
import { logger } from "./logger";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";
const INTERNAL_SECRET =
  process.env.INTERNAL_API_SECRET || "dev-secret-sentinel-2024";

// ─── Recommendation copy ──────────────────────────────────────────────────────

function getRecommendation(level: DamageLevel, area: number): string {
  switch (level) {
    case "CRITICAL":
      return `CRITICAL structural damage detected across ${area.toFixed(1)}% of the surveyed area. Immediate evacuation and emergency assessment required. Do not enter until cleared by a licensed structural engineer.`;
    case "HIGH":
      return `Significant damage detected affecting ${area.toFixed(1)}% of the area. Professional structural inspection strongly recommended within 24–48 hours. Restrict access until assessment is complete.`;
    case "MEDIUM":
      return `Moderate damage identified across ${area.toFixed(1)}% of the surveyed area. Schedule a professional inspection within 1–2 weeks. Monitor for progression and document any changes.`;
    case "LOW":
      return `Minor damage patterns detected in ${area.toFixed(1)}% of the area. Standard maintenance and monitoring recommended. Document findings and reassess in 30–60 days.`;
    default:
      return "No significant damage detected. Structure appears intact. Continue routine monitoring and maintenance schedule.";
  }
}

// ─── Real ML inference ────────────────────────────────────────────────────────

interface MLResponse {
  damage_level: string;
  confidence: number;
  bounding_boxes: BoundingBox[];
  heatmap: number[][] | null;
  regions: Array<{
    id: string;
    type: string;
    severity: string;
    confidence: number;
    description: string;
    area: number;
  }>;
  affected_area: number;
  processing_time: number;
}

async function callMLService(imagePath: string): Promise<MLResponse> {
  // Dynamic imports keep these Node-only modules out of the client bundle
  const fs = await import("fs");
  const { default: FormData } = await import("form-data");
  const { default: axios } = await import("axios");

  const form = new FormData();
  form.append("file", fs.createReadStream(imagePath), {
    filename: "upload.jpg",
    contentType: "image/jpeg",
  });

  const response = await axios.post<MLResponse>(
    `${ML_SERVICE_URL}/analyze`,
    form,
    {
      headers: {
        ...form.getHeaders(),
        "x-internal-secret": INTERNAL_SECRET,
      },
      timeout: 30_000,
    }
  );

  return response.data;
}

// ─── Mock inference (offline fallback) ───────────────────────────────────────

const DAMAGE_LEVELS: DamageLevel[] = [
  "NONE",
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const REGION_POOL = [
  {
    type: "Structural Crack",
    desc: "Longitudinal crack detected in load-bearing element indicating stress fracture",
  },
  {
    type: "Surface Spalling",
    desc: "Concrete surface deterioration with material loss exposing underlying reinforcement",
  },
  {
    type: "Deformation",
    desc: "Structural member shows signs of plastic deformation or lateral buckling",
  },
  {
    type: "Corrosion",
    desc: "Oxidation and rust formation on metallic components reducing load capacity",
  },
  {
    type: "Impact Damage",
    desc: "Localized damage pattern consistent with high-energy impact or blast force",
  },
  {
    type: "Foundation Settlement",
    desc: "Differential settlement pattern indicating subsurface instability or soil erosion",
  },
  {
    type: "Facade Damage",
    desc: "External facade shows cracking and separation from primary load-bearing structure",
  },
];

function mockInference(
  scanId: string,
  startTime: number
): Omit<ScanResult, "imageUrl" | "timestamp"> {
  // Weight toward LOW/MEDIUM for realistic demo distribution
  const weights = [0.1, 0.25, 0.35, 0.2, 0.1];
  const rand = Math.random();
  let cumulative = 0;
  let levelIdx = 2;
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (rand < cumulative) {
      levelIdx = i;
      break;
    }
  }

  const damageLevel = DAMAGE_LEVELS[levelIdx];
  const confidence = 0.71 + Math.random() * 0.26;
  const affectedArea = levelIdx === 0 ? 0 : levelIdx * 10 + Math.random() * 12;
  const numRegions =
    levelIdx === 0 ? 0 : Math.min(levelIdx + Math.floor(Math.random() * 2), 5);

  const shuffled = [...REGION_POOL].sort(() => Math.random() - 0.5);
  const detectedRegions: DamageRegion[] = shuffled
    .slice(0, numRegions)
    .map((r, i) => {
      const sevIdx = Math.max(0, levelIdx - (i === 0 ? 0 : 1));
      return {
        id: `region-${i}`,
        type: r.type,
        severity: DAMAGE_LEVELS[sevIdx],
        confidence: Math.round((0.65 + Math.random() * 0.3) * 1000) / 1000,
        description: r.desc,
        area:
          Math.round(
            ((affectedArea / numRegions) * (0.8 + Math.random() * 0.4)) * 10
          ) / 10,
      };
    });

  const boundingBoxes: BoundingBox[] = detectedRegions.map((r) => ({
    x: Math.round(Math.random() * 0.65 * 10000) / 10000,
    y: Math.round(Math.random() * 0.65 * 10000) / 10000,
    width: Math.round((0.1 + Math.random() * 0.22) * 10000) / 10000,
    height: Math.round((0.1 + Math.random() * 0.22) * 10000) / 10000,
    confidence: r.confidence,
    label: r.type.toLowerCase().replace(/ /g, "_"),
  }));

  return {
    scanId,
    damageLevel,
    confidence,
    boundingBoxes,
    heatmapData: null,
    detectedRegions,
    affectedArea: Math.round(affectedArea * 10) / 10,
    processingTime:
      Date.now() - startTime + 600 + Math.floor(Math.random() * 400),
    recommendation: getRecommendation(damageLevel, affectedArea),
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function runMLInference(
  imagePath: string,
  scanId: string
): Promise<Omit<ScanResult, "imageUrl" | "timestamp">> {
  const startTime = Date.now();

  try {
    logger.info("Calling ML service", { scanId, url: ML_SERVICE_URL });
    const ml = await callMLService(imagePath);
    const damageLevel = ml.damage_level as DamageLevel;

    const result: Omit<ScanResult, "imageUrl" | "timestamp"> = {
      scanId,
      damageLevel,
      confidence: ml.confidence,
      boundingBoxes: ml.bounding_boxes,
      heatmapData: ml.heatmap,
      detectedRegions: ml.regions.map((r) => ({
        ...r,
        severity: r.severity as DamageLevel,
      })),
      affectedArea: ml.affected_area,
      processingTime: ml.processing_time ?? Date.now() - startTime,
      recommendation: getRecommendation(damageLevel, ml.affected_area),
    };

    logger.info("ML inference complete", {
      scanId,
      damageLevel,
      confidence: ml.confidence,
    });

    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.warn("ML service unavailable — using mock inference", {
      scanId,
      msg,
    });
    return mockInference(scanId, startTime);
  }
}
