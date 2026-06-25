import { NextResponse } from "next/server";

export async function GET() {
  const mlUrl = process.env.ML_SERVICE_URL || "http://localhost:8000";
  let mlStatus = "unknown";

  try {
    const res = await fetch(`${mlUrl}/health`, { signal: AbortSignal.timeout(3000) });
    mlStatus = res.ok ? "online" : "degraded";
  } catch {
    mlStatus = "offline";
  }

  return NextResponse.json({
    status: "ok",
    version: "2.4.1",
    timestamp: new Date().toISOString(),
    services: {
      api: "online",
      ml: mlStatus,
    },
  });
}
