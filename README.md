# SENTINEL — AI Damage Detection

Military-grade computer vision for structural damage analysis.

## Quick Start (Recommended)

```bash
# One command — handles everything:
bash setup.sh
```

Then open http://localhost:3000

---

## Manual Setup

### Requirements
- Node.js 18+  (`node -v` to check)
- npm 9+

### Steps

```bash
# 1. Create uploads folder
mkdir -p uploads

# 2. Set up environment
cp .env.example .env.local   # skip if .env.local already exists

# 3. Install dependencies
npm install

# 4. Start dev server
npm run dev
```

Open http://localhost:3000

---

## Python ML Service (Optional)

The app works fully without this — it uses mock inference automatically.

To use the real ResNet-50 model:

```bash
# In a second terminal
cd ml-service
pip install -r requirements.txt
python run.py
```

The ML service runs on http://localhost:8000

---

## Docker (Alternative — No Manual Setup)

```bash
docker compose up --build
```

---

## Environment Variables

See `.env.example` for all options. Key ones:

| Variable | Default | Description |
|----------|---------|-------------|
| `ML_SERVICE_URL` | `http://localhost:8000` | Python ML service URL |
| `MAX_FILE_SIZE` | `10485760` | Max upload size (bytes) |
| `INTERNAL_API_SECRET` | `dev-secret-sentinel-2024` | Internal API auth |

---

## Supported Image Formats

JPG · PNG · WebP · Max 10 MB

---

## Architecture

```
sentinel/
├── app/                  # Next.js App Router pages
│   ├── page.tsx          # Landing + upload UI
│   ├── scan/             # Scan progress page
│   ├── results/[scanId]/ # Results page
│   └── api/              # API routes
│       ├── upload/       # POST — accepts image, runs inference
│       ├── results/      # GET  — fetch stored scan result
│       └── image/        # GET  — serve uploaded image
├── components/           # React components
├── lib/                  # Shared utilities
│   ├── store.ts          # In-memory result store (global-safe)
│   ├── mlClient.ts       # ML service client + mock fallback
│   ├── types.ts          # TypeScript types
│   └── validation.ts     # File validation + ID sanitization
└── ml-service/           # Python FastAPI inference service
```
