import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { validateImageFile } from "@/lib/validation";
import { runMLInference } from "@/lib/mlClient";
import { resultStore } from "@/lib/store";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const maxDuration = 60;

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

async function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }
}

function extFromMime(mime: string): string {
  switch (mime) {
    case "image/png":  return "png";
    case "image/webp": return "webp";
    default:           return "jpg";
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureUploadDir();

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { error: "Invalid form data" },
        { status: 400 }
      );
    }

    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided. Send a multipart field named 'image'." },
        { status: 400 }
      );
    }

    // Validate type and size
    const validation = validateImageFile({
      mimetype: file.type,
      size: file.size,
    });

    if (!validation.valid) {
      logger.warn("File validation failed", { error: validation.error });
      return NextResponse.json({ error: validation.error }, { status: 422 });
    }

    // Read file into buffer
    const arrayBuffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);

    // Save to disk
    const scanId = uuidv4();
    const ext = extFromMime(file.type);
    const filename = `${scanId}.${ext}`;
    const filepath = path.join(UPLOAD_DIR, filename);

    await writeFile(filepath, uint8);
    logger.info("File saved", { scanId, filename, bytes: uint8.length });

    // Run ML inference (real service or mock fallback)
    const mlResult = await runMLInference(filepath, scanId);

    // Build and store result
    const fullResult = {
      ...mlResult,
      scanId,
      imageUrl: `/api/image/${filename}`,
      timestamp: new Date().toISOString(),
    };

    resultStore.set(scanId, fullResult);

    // Guard: verify the result was actually stored before returning the scanId
    if (!resultStore.has(scanId)) {
      logger.error("Result failed to persist in store", { scanId });
      return NextResponse.json(
        { error: "Analysis complete but result could not be stored. Please try again." },
        { status: 500 }
      );
    }

    logger.info("Scan stored and verified", {
      scanId,
      damageLevel: fullResult.damageLevel,
    });

    return NextResponse.json(
      { scanId, status: "complete", message: "Analysis complete" },
      { status: 200 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    logger.error("Upload route error", { msg });
    return NextResponse.json(
      { error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
