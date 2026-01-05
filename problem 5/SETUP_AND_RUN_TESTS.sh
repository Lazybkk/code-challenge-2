#!/bin/bash

echo "🔧 Setting up test environment..."

# Step 1: Install dependencies
echo "📦 Step 1: Installing dependencies..."
npm install

# Step 2: Generate Prisma Client
echo "📦 Step 2: Generating Prisma Client..."
npm run db:generate

# Step 3: Create test database
echo "🗄️  Step 3: Creating test database..."
DATABASE_URL="file:./test.db" npx prisma migrate deploy

# Step 4: Run tests
echo "🧪 Step 4: Running tests..."
npm test

echo "✅ Done!"

