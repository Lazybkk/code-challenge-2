# Complete Test Setup Guide

## ⚠️ IMPORTANT: Run These Commands in Order

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Generate Prisma Client
```bash
npm run db:generate
```
**This is CRITICAL!** Tests will fail without this.

### Step 3: Create Test Database
```bash
DATABASE_URL="file:./test.db" npx prisma migrate deploy
```
This creates the test database with the Post table.

### Step 4: Run Tests
```bash
npm test
```

## 🚀 Quick Setup (All-in-One)
```bash
npm install && npm run db:generate && DATABASE_URL="file:./test.db" npx prisma migrate deploy && npm test
```

## 🔍 Troubleshooting

### Error: "Cannot find module '@prisma/client'"
**Solution:**
```bash
npm run db:generate
```

### Error: "Table 'Post' does not exist" or "P2021"
**Solution:**
```bash
DATABASE_URL="file:./test.db" npx prisma migrate deploy
```

### Error: "PrismaClient is not configured"
**Solution:**
```bash
npm run db:generate
```

### Error: "Timeout" or connection errors
**Check:**
1. Is Prisma Client generated? (`ls node_modules/.prisma/client`)
2. Does test database exist? (`ls test.db`)
3. Run setup again: `npm run test:setup`

## 📝 Verify Setup

```bash
# Check Prisma Client
ls node_modules/.prisma/client

# Check test database
ls test.db

# Check Prisma schema
cat prisma/schema.prisma
```

## ✅ Expected Test Output

After successful setup, you should see:
```
PASS  tests/postService.test.ts
PASS  tests/postController.test.ts
PASS  tests/validation.test.ts

Test Suites: 3 passed, 3 total
Tests:       X passed, X total
```

## 🎯 New Test Setup Script

I've added a new script to package.json:
```bash
npm run test:setup
```

This will:
1. Generate Prisma Client
2. Create test database
3. Run migrations

Then you can run:
```bash
npm test
```

