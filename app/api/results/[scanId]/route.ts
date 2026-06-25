import { NextRequest, NextResponse } from "next/server";
import { resultStore } from "@/lib/store";
import { sanitizeScanId } from "@/lib/validation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: { scanId: string } }
) {
  const { scanId } = params;

  if (!scanId || !sanitizeScanId(scanId)) {
    logger.warn("Invalid scan ID format", { scanId });
    return NextResponse.json(
      { error: "Invalid scan ID format" },
      { status: 400 }
    );
  }

  const result = resultStore.get(scanId);

  if (!result) {
    // Return 404 — the ScanContent poller treats 404 as "still processing"
    // and keeps polling. Any other error code is treated as a hard failure.
    logger.warn("Result not found", { scanId });
    return NextResponse.json(
      { error: "Scan result not found or expired" },
      { status: 404 }
    );
  }

  logger.info("Result fetched", { scanId });
  return NextResponse.json(result);
}
