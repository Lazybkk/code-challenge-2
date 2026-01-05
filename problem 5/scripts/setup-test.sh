#!/bin/bash

# Setup script for tests
echo "🔧 Setting up test environment..."

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
npm run db:generate

# Create test database if it doesn't exist
if [ ! -f "test.db" ]; then
    echo "🗄️  Creating test database..."
    DATABASE_URL="file:./test.db" npx prisma migrate deploy
else
    echo "✅ Test database already exists"
fi

echo "✅ Test environment ready!"
echo ""
echo "Run tests with: npm test"

