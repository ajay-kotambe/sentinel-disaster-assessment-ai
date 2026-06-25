"""
Quick smoke-test for the DamageAnalyzer without running the FastAPI server.
Usage:
    python test_inference.py path/to/image.jpg
    python test_inference.py  # uses a generated test image
"""

import sys
import json
import time
from PIL import Image, ImageDraw
import numpy as np


def create_test_image(path: str = "/tmp/test_damage.jpg") -> str:
    """Create a synthetic 'damaged building' test image"""
    img = Image.new("RGB", (640, 480), color=(120, 100, 90))
    draw = ImageDraw.Draw(img)

    # Simulate a building facade
    draw.rectangle([50, 50, 590, 430], outline=(80, 70, 60), width=3)
    draw.rectangle([100, 100, 250, 200], outline=(80, 70, 60), width=2)  # window 1
    draw.rectangle([300, 100, 450, 200], outline=(80, 70, 60), width=2)  # window 2
    draw.rectangle([500, 100, 590, 200], outline=(80, 70, 60), width=2)  # window 3

    # Add crack-like patterns
    for i in range(20):
        x1 = np.random.randint(50, 590)
        y1 = np.random.randint(50, 430)
        x2 = x1 + np.random.randint(-40, 40)
        y2 = y1 + np.random.randint(-40, 40)
        draw.line([(x1, y1), (x2, y2)], fill=(40, 30, 20), width=2)

    img.save(path)
    return path


def main():
    from inference import DamageAnalyzer

    image_path = sys.argv[1] if len(sys.argv) > 1 else create_test_image()
    print(f"[TEST] Loading image: {image_path}")

    try:
        image = Image.open(image_path).convert("RGB")
    except Exception as e:
        print(f"[ERROR] Cannot open image: {e}")
        sys.exit(1)

    print(f"[TEST] Image size: {image.size}")
    print("[TEST] Initialising DamageAnalyzer...")

    analyzer = DamageAnalyzer()

    print("[TEST] Running inference...")
    t0 = time.time()
    result = analyzer.analyze(image)
    elapsed = int((time.time() - t0) * 1000)

    print(f"\n{'='*50}")
    print(f"  DAMAGE LEVEL  : {result['damage_level']}")
    print(f"  CONFIDENCE    : {result['confidence']*100:.1f}%")
    print(f"  AFFECTED AREA : {result['affected_area']:.1f}%")
    print(f"  BBOX COUNT    : {len(result['bounding_boxes'])}")
    print(f"  REGION COUNT  : {len(result['regions'])}")
    print(f"  HEATMAP       : {'yes' if result['heatmap'] else 'no'}")
    print(f"  TIME          : {elapsed}ms")
    print(f"{'='*50}\n")

    if result["regions"]:
        print("Detected Regions:")
        for r in result["regions"]:
            print(f"  [{r['severity']}] {r['type']} — {r['confidence']*100:.0f}% confidence, {r['area']:.1f}% area")

    print("\n[TEST] Full JSON:")
    # Truncate heatmap for readability
    display = dict(result)
    if display.get("heatmap"):
        display["heatmap"] = f"<{len(result['heatmap'])}x{len(result['heatmap'][0])} array>"
    print(json.dumps(display, indent=2))

    print("\n[TEST] ✓ Inference test passed")


if __name__ == "__main__":
    main()
