"""
Sentinel Damage Scan — ML Microservice
FastAPI server exposing ResNet-50 CNN inference with Grad-CAM heatmaps
"""

import os
import io
import time
import uuid
import logging
from typing import Optional

import numpy as np
from fastapi import FastAPI, File, UploadFile, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import Image
from dotenv import load_dotenv

from inference import DamageAnalyzer

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="[SENTINEL-ML][%(asctime)s][%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

INTERNAL_SECRET = os.getenv("INTERNAL_API_SECRET", "dev-secret-sentinel-2024")

app = FastAPI(
    title="Sentinel ML Service",
    description="Damage detection inference API",
    version="2.4.1",
    docs_url="/docs",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Load model once at startup
analyzer = DamageAnalyzer()


class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float
    confidence: float
    label: str


class DamageRegion(BaseModel):
    id: str
    type: str
    severity: str
    confidence: float
    description: str
    area: float


class AnalysisResponse(BaseModel):
    damage_level: str
    confidence: float
    bounding_boxes: list[BoundingBox]
    heatmap: Optional[list[list[float]]]
    regions: list[DamageRegion]
    affected_area: float
    processing_time: int


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "model": "ResNet-50",
        "device": analyzer.device,
        "ready": analyzer.model_ready,
    }


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze(
    file: UploadFile = File(...),
    x_internal_secret: Optional[str] = Header(None),
):
    # Validate internal secret
    if x_internal_secret != INTERNAL_SECRET:
        raise HTTPException(status_code=403, detail="Unauthorized")

    # Validate file type
    if file.content_type not in ["image/jpeg", "image/jpg", "image/png", "image/webp"]:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid file type: {file.content_type}",
        )

    start_time = time.time()

    # Read image
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:  # 10MB
        raise HTTPException(status_code=422, detail="File too large")

    try:
        image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=422, detail="Cannot open image file")

    logger.info(f"Analyzing image: {image.size}, mode={image.mode}")

    # Run inference
    try:
        result = analyzer.analyze(image)
    except Exception as e:
        logger.error(f"Inference error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Inference failed")

    processing_time = int((time.time() - start_time) * 1000)
    result["processing_time"] = processing_time

    logger.info(
        f"Analysis complete: level={result['damage_level']}, "
        f"confidence={result['confidence']:.3f}, time={processing_time}ms"
    )

    return result
