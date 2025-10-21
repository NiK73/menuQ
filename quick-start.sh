#!/bin/bash

# QR Menu Platform - Quick Start Script
# This script helps you set up the project quickly

set -e

echo "🚀 QR Menu Platform - Quick Start"
echo "=================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. You'll need to set up PostgreSQL manually."
    echo "   Or install Docker from: https://www.docker.com/get-started"
    DOCKER_AVAILABLE=false
else
    echo "✅ Docker is available"
    DOCKER_AVAILABLE=true
fi

echo ""
echo "📦 Step 1: Installing Backend Dependencies"
echo "=========================================="
cd backend
if [ ! -d "node_modules" ]; then
    npm install
    echo "✅ Backend dependencies installed"
else
    echo "✅ Backend dependencies already installed"
fi

echo ""
echo "📦 Step 2: Installing Frontend Dependencies"
echo "==========================================="
cd ../frontend
if [ ! -d "node_modules" ]; then
    npm install
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies already installed"
fi
cd ..

echo ""
echo "🗄️  Step 3: Setting up Database"
echo "=============================="
if [ "$DOCKER_AVAILABLE" = true ]; then
    echo "Starting PostgreSQL with Docker..."
    docker-compose up -d
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
    echo "✅ PostgreSQL is running"
else
    echo "⚠️  Please ensure PostgreSQL is running manually"
    echo "   Connection string: postgresql://postgres:password@localhost:5432/qrmenu"
fi

echo ""
echo "⚙️  Step 4: Configuring Environment"
echo "==================================="

# Backend .env
if [ ! -f "backend/.env" ]; then
    echo "Creating backend/.env file..."
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env"
    echo "⚠️  Please edit backend/.env if you need to customize settings"
else
    echo "✅ backend/.env already exists"
fi

# Frontend .env.local
if [ ! -f "frontend/.env.local" ]; then
    echo "Creating frontend/.env.local file..."
    cp frontend/.env.example frontend/.env.local
    echo "✅ Created frontend/.env.local"
else
    echo "✅ frontend/.env.local already exists"
fi

echo ""
echo "🗄️  Step 5: Running Database Migrations"
echo "======================================"
cd backend
npx prisma migrate dev --name init
npx prisma generate
echo "✅ Database schema created"

echo ""
echo "🌱 Step 6: Seeding Sample Data (Optional)"
echo "========================================"
read -p "Do you want to seed sample data? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    node src/utils/seed.js
else
    echo "⏭️  Skipped seeding"
fi
cd ..

echo ""
echo "✅ Setup Complete!"
echo "=================="
echo ""
echo "🚀 To start the application:"
echo ""
echo "Terminal 1 - Backend:"
echo "  cd backend && npm run dev"
echo ""
echo "Terminal 2 - Frontend:"
echo "  cd frontend && npm run dev"
echo ""
echo "📱 Access Points:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:5000"
echo "  API Health: http://localhost:5000/api/v1/health"
echo ""
echo "📚 Documentation:"
echo "  - README.md - Project overview"
echo "  - SETUP_GUIDE.md - Detailed setup guide"
echo "  - PROJECT_SUMMARY.md - Complete feature list"
echo ""
echo "💡 Next Steps:"
echo "  1. Start both backend and frontend servers"
echo "  2. Visit http://localhost:3000"
echo "  3. Check PROJECT_SUMMARY.md for login credentials (if seeded)"
echo "  4. Explore the menu and place a test order"
echo ""
echo "Need help? Check the documentation files!"
echo ""

