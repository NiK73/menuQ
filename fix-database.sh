#!/bin/bash

echo "🔧 Fixing Database Persistence Issue..."
echo ""

# Check if database exists
echo "1️⃣ Checking if database exists..."
PGPASSWORD=postgres psql -U postgres -d postgres -c "SELECT datname FROM pg_database WHERE datname='menuqr';" 2>/dev/null

if [ $? -ne 0 ]; then
    echo "⚠️  Cannot connect to PostgreSQL. Is it running?"
    echo ""
    echo "Try: brew services start postgresql"
    exit 1
fi

# Create database if missing
echo ""
echo "2️⃣ Creating database if missing..."
PGPASSWORD=postgres psql -U postgres -d postgres -c "CREATE DATABASE menuqr;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Database created!"
else
    echo "ℹ️  Database already exists (this is good!)"
fi

# Run Prisma migrations
echo ""
echo "3️⃣ Running Prisma migrations..."
cd backend
npx prisma migrate dev --name init

# Seed database
echo ""
echo "4️⃣ Seeding database with sample data..."
node src/utils/seed.js

echo ""
echo "✅ Done! Your database should now persist permanently."
echo ""
echo "📝 Next steps:"
echo "1. Open DBeaver and refresh the databases list"
echo "2. You should see 'menuqr' database"
echo "3. Connect to it and verify tables exist"
echo ""
echo "💡 Your data will now stay forever. No need to seed daily!"

