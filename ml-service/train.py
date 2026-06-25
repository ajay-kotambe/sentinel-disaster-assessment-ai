"""
Sentinel — ResNet-50 Fine-tuning Script
========================================
Use this to fine-tune on a labelled damage dataset.

Dataset structure expected:
  data/
    train/
      0_NONE/       <- images with no damage
      1_LOW/        <- images with low damage
      2_MEDIUM/     <- images with medium damage
      3_HIGH/       <- images with high damage
      4_CRITICAL/   <- images with critical damage
    val/
      (same structure)

After training, the weights are saved to:
  models/resnet50_damage.pth

Then in inference.py, load them:
  self.model.load_state_dict(torch.load("./models/resnet50_damage.pth", map_location=self.device))
"""

import os
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from inference import DamageCNN

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
DATA_DIR = "./data"
MODEL_OUT = "./models/resnet50_damage.pth"
EPOCHS = 20
BATCH_SIZE = 32
LR = 1e-4

train_transforms = transforms.Compose([
    transforms.RandomResizedCrop(224, scale=(0.7, 1.0)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomVerticalFlip(p=0.2),
    transforms.ColorJitter(brightness=0.3, contrast=0.3, saturation=0.2),
    transforms.RandomRotation(15),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

val_transforms = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])


def train():
    os.makedirs("models", exist_ok=True)

    print(f"[SENTINEL] Using device: {DEVICE}")
    print(f"[SENTINEL] Loading dataset from {DATA_DIR}")

    train_dataset = datasets.ImageFolder(
        os.path.join(DATA_DIR, "train"), transform=train_transforms
    )
    val_dataset = datasets.ImageFolder(
        os.path.join(DATA_DIR, "val"), transform=val_transforms
    )

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=4)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=4)

    print(f"[SENTINEL] Train: {len(train_dataset)} images | Val: {len(val_dataset)} images")
    print(f"[SENTINEL] Classes: {train_dataset.classes}")

    model = DamageCNN(num_classes=5).to(DEVICE)

    # Freeze backbone, only train classifier initially
    for param in model.features.parameters():
        param.requires_grad = False

    optimizer = torch.optim.AdamW(model.classifier.parameters(), lr=LR, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)

    best_val_acc = 0.0

    for epoch in range(EPOCHS):
        # Unfreeze backbone after 5 epochs
        if epoch == 5:
            for param in model.features.parameters():
                param.requires_grad = True
            optimizer = torch.optim.AdamW(model.parameters(), lr=LR * 0.1, weight_decay=1e-4)
            print("[SENTINEL] Unfreezing backbone for full fine-tune")

        # Train
        model.train()
        train_loss = 0.0
        correct = 0
        total = 0

        for batch_idx, (inputs, targets) in enumerate(train_loader):
            inputs, targets = inputs.to(DEVICE), targets.to(DEVICE)
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, targets)
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()

            train_loss += loss.item()
            _, predicted = outputs.max(1)
            correct += predicted.eq(targets).sum().item()
            total += targets.size(0)

            if batch_idx % 10 == 0:
                print(
                    f"  Epoch {epoch+1}/{EPOCHS} | Batch {batch_idx}/{len(train_loader)} | "
                    f"Loss: {train_loss/(batch_idx+1):.4f} | Acc: {100.*correct/total:.1f}%"
                )

        # Validate
        model.eval()
        val_correct = 0
        val_total = 0
        with torch.no_grad():
            for inputs, targets in val_loader:
                inputs, targets = inputs.to(DEVICE), targets.to(DEVICE)
                outputs = model(inputs)
                _, predicted = outputs.max(1)
                val_correct += predicted.eq(targets).sum().item()
                val_total += targets.size(0)

        val_acc = 100.0 * val_correct / val_total
        print(f"[SENTINEL] Epoch {epoch+1} | Val Acc: {val_acc:.2f}%")

        if val_acc > best_val_acc:
            best_val_acc = val_acc
            torch.save(model.state_dict(), MODEL_OUT)
            print(f"[SENTINEL] ✓ Saved best model (val_acc={val_acc:.2f}%)")

        scheduler.step()

    print(f"\n[SENTINEL] Training complete. Best val accuracy: {best_val_acc:.2f}%")
    print(f"[SENTINEL] Model saved to: {MODEL_OUT}")


if __name__ == "__main__":
    train()
