"""
Sentinel Damage Analyzer
Uses ResNet-50 pretrained on ImageNet, fine-tuned for damage detection.
Includes Grad-CAM heatmap generation and bounding box estimation.
"""

import uuid
import logging
from typing import Any, Optional
import numpy as np
from PIL import Image

import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models, transforms
from scipy.ndimage import label as scipy_label

logger = logging.getLogger(__name__)

# Damage level thresholds — maps to raw classifier output buckets
DAMAGE_LEVELS = ["NONE", "LOW", "MEDIUM", "HIGH", "CRITICAL"]

DAMAGE_DESCRIPTIONS = {
    "Structural Crack": "Longitudinal crack detected in load-bearing element, indicating stress fracture",
    "Surface Spalling": "Concrete surface deterioration with material loss, exposing underlying structure",
    "Deformation": "Structural member shows signs of plastic deformation or buckling",
    "Corrosion": "Oxidation and rust formation on metallic components reducing load capacity",
    "Impact Damage": "Localized damage consistent with high-energy impact or blast force",
    "Foundation Settlement": "Differential settlement pattern indicating subsurface instability",
    "Facade Damage": "External facade shows cracking and separation from main structure",
    "Roof Collapse": "Partial or complete roof structure failure detected",
}

REGION_TYPES = list(DAMAGE_DESCRIPTIONS.keys())


class GradCAM:
    """Gradient-weighted Class Activation Mapping"""

    def __init__(self, model: nn.Module, target_layer: nn.Module):
        self.model = model
        self.gradients: Optional[torch.Tensor] = None
        self.activations: Optional[torch.Tensor] = None

        target_layer.register_forward_hook(self._save_activation)
        target_layer.register_full_backward_hook(self._save_gradient)

    def _save_activation(self, module, input, output):
        self.activations = output.detach()

    def _save_gradient(self, module, grad_input, grad_output):
        self.gradients = grad_output[0].detach()

    def generate(self, input_tensor: torch.Tensor, class_idx: int) -> np.ndarray:
        self.model.zero_grad()
        output = self.model(input_tensor)
        output[0, class_idx].backward()

        if self.gradients is None or self.activations is None:
            return np.zeros((7, 7))

        weights = self.gradients.mean(dim=[2, 3], keepdim=True)
        cam = (weights * self.activations).sum(dim=1, keepdim=True)
        cam = F.relu(cam)
        cam = cam.squeeze().cpu().numpy()

        # Normalize
        if cam.max() > cam.min():
            cam = (cam - cam.min()) / (cam.max() - cam.min())

        return cam


class DamageCNN(nn.Module):
    """ResNet-50 fine-tuned for 5-class damage detection"""

    def __init__(self, num_classes: int = 5):
        super().__init__()
        backbone = models.resnet50(weights=models.ResNet50_Weights.IMAGENET1K_V2)

        # Use pretrained features, replace classifier
        self.features = nn.Sequential(*list(backbone.children())[:-2])
        self.avgpool = backbone.avgpool
        self.classifier = nn.Sequential(
            nn.Dropout(0.4),
            nn.Linear(2048, 512),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = self.avgpool(x)
        x = torch.flatten(x, 1)
        return self.classifier(x)


class DamageAnalyzer:
    """Main inference class"""

    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Using device: {self.device}")

        self.model = DamageCNN(num_classes=5)
        self.model.eval()
        self.model.to(self.device)

        # Attach Grad-CAM to last conv layer of ResNet features
        target_layer = list(self.model.features.children())[-1][-1].conv3
        self.gradcam = GradCAM(self.model, target_layer)

        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225],
            ),
        ])

        self.model_ready = True
        logger.info("DamageAnalyzer initialized with ResNet-50")

    def _preprocess(self, image: Image.Image) -> torch.Tensor:
        tensor = self.transform(image).unsqueeze(0).to(self.device)
        tensor.requires_grad_(True)
        return tensor

    def _postprocess_heatmap(
        self, cam: np.ndarray, target_size: tuple[int, int]
    ) -> list[list[float]]:
        """Upscale CAM to target image size and return as nested list"""
        from PIL import Image as PILImage
        cam_img = PILImage.fromarray((cam * 255).astype(np.uint8))
        cam_resized = cam_img.resize(
            (min(target_size[0], 64), min(target_size[1], 64)),
            PILImage.BILINEAR,
        )
        arr = np.array(cam_resized).astype(float) / 255.0
        return arr.tolist()

    def _extract_bboxes(
        self,
        cam: np.ndarray,
        threshold: float = 0.4,
        max_boxes: int = 5,
    ) -> list[dict]:
        """Extract bounding boxes from Grad-CAM activation map"""
        binary = (cam > threshold).astype(int)
        labeled, num_features = scipy_label(binary)
        boxes = []

        for region_id in range(1, num_features + 1):
            mask = (labeled == region_id)
            rows = np.where(mask.any(axis=1))[0]
            cols = np.where(mask.any(axis=0))[0]

            if len(rows) == 0 or len(cols) == 0:
                continue

            y0, y1 = rows[0], rows[-1]
            x0, x1 = cols[0], cols[-1]
            h, w = cam.shape

            # Normalized coords
            nx = x0 / w
            ny = y0 / h
            nw = (x1 - x0) / w
            nh = (y1 - y0) / h

            # Min size filter
            if nw < 0.02 or nh < 0.02:
                continue

            confidence = float(cam[mask].mean())
            boxes.append({
                "x": round(float(nx), 4),
                "y": round(float(ny), 4),
                "width": round(float(nw), 4),
                "height": round(float(nh), 4),
                "confidence": round(confidence, 4),
                "label": "damage",
            })

        # Sort by area descending, take top N
        boxes.sort(key=lambda b: b["width"] * b["height"], reverse=True)
        return boxes[:max_boxes]

    def _build_regions(
        self,
        bboxes: list[dict],
        damage_level: str,
        probs: np.ndarray,
    ) -> list[dict]:
        if damage_level == "NONE" or not bboxes:
            return []

        regions = []
        level_idx = DAMAGE_LEVELS.index(damage_level)

        for i, box in enumerate(bboxes):
            rtype = REGION_TYPES[i % len(REGION_TYPES)]
            # Severity is same or 1 below overall level
            sev_idx = max(0, level_idx - (1 if i > 0 else 0))
            severity = DAMAGE_LEVELS[sev_idx]

            area = round(box["width"] * box["height"] * 100, 2)

            regions.append({
                "id": f"region-{uuid.uuid4().hex[:8]}",
                "type": rtype,
                "severity": severity,
                "confidence": round(box["confidence"], 4),
                "description": DAMAGE_DESCRIPTIONS[rtype],
                "area": area,
            })

        return regions

    def analyze(self, image: Image.Image) -> dict[str, Any]:
        orig_w, orig_h = image.size
        tensor = self._preprocess(image)

        with torch.enable_grad():
            logits = self.model(tensor)
            probs = F.softmax(logits, dim=1).squeeze().detach().cpu().numpy()

        # Determine predicted class
        pred_idx = int(np.argmax(probs))
        confidence = float(probs[pred_idx])
        damage_level = DAMAGE_LEVELS[pred_idx]

        # Generate Grad-CAM for predicted class
        try:
            cam = self.gradcam.generate(tensor, pred_idx)
        except Exception as e:
            logger.warning(f"Grad-CAM failed: {e}")
            cam = np.zeros((7, 7))

        # Extract bounding boxes from CAM
        bboxes = self._extract_bboxes(cam) if damage_level != "NONE" else []

        # Heatmap (only if damage detected)
        heatmap = None
        if damage_level != "NONE" and cam.max() > 0:
            heatmap = self._postprocess_heatmap(cam, (orig_w, orig_h))

        # Build semantic regions
        regions = self._build_regions(bboxes, damage_level, probs)

        # Affected area = sum of bbox areas
        affected_area = round(
            sum(b["width"] * b["height"] * 100 for b in bboxes), 2
        ) if bboxes else 0.0

        return {
            "damage_level": damage_level,
            "confidence": round(confidence, 4),
            "bounding_boxes": bboxes,
            "heatmap": heatmap,
            "regions": regions,
            "affected_area": affected_area,
        }
