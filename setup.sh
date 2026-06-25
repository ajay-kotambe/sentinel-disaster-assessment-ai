#!/usr/bin/env bash
set -e

echo ""
echo "════════════════════════════════════════"
echo "  SENTINEL — Setup & Run"
echo "════════════════════════════════════════"
echo ""

# 1. Check Node version
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 18 ]; then
  echo "❌ Node.js 18+ is required. Current: $(node -v 2>/dev/null || echo 'not found')"
  exit 1
fi
echo "✅ Node.js $(node -v)"

# 2. Create uploads directory
mkdir -p uploads
echo "✅ uploads/ directory ready"

# 3. Copy .env if missing
if [ ! -f ".env.local" ]; then
  cp .env.example .env.local
  echo "✅ .env.local created from .env.example"
else
  echo "✅ .env.local already exists"
fi

# 4. Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"

# 5. Start dev server
echo ""
echo "🚀 Starting Sentinel on http://localhost:3000"
echo "   (Python ML service is optional — mock inference is used if offline)"
echo ""
npm run dev
