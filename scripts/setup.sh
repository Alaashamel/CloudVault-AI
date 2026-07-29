#!/bin/bash
# CloudVault AI Setup Script

echo "🚀 Setting up CloudVault AI..."

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "❌ npm is required"; exit 1; }

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Setup backend
echo "🔧 Setting up backend..."
cd backend
npm install
cp .env.example .env 2>/dev/null || echo "⚠️  No .env.example found"
npx prisma generate
npx prisma db push 2>/dev/null || echo "⚠️  Database not available"
cd ..

# Setup frontend
echo "🎨 Setting up frontend..."
cd frontend
npm install
cp .env.example .env.local 2>/dev/null || echo "⚠️  No .env.example found"
cd ..

echo "✅ Setup complete! Run 'npm run dev' to start."
