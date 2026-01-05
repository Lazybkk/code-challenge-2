# 🚨 CRITICAL: Test Setup Instructions

## ⚠️ Tests WILL FAIL if you don't run these commands first!

### Step-by-Step Setup (MUST DO IN ORDER):

```bash
# 1. Install all dependencies
npm install

# 2. Generate Prisma Client (CRITICAL!)
npm run db:generate

# 3. Create test database with migrations
DATABASE_URL="file:./test.db" npx prisma migrate deploy

# 4. Now you can run tests
npm test
```

## 🚀 Quick Setup Script

I've created a script that does everything:

```bash
chmod +x SETUP_AND_RUN_TESTS.sh
./SETUP_AND_RUN_TESTS.sh
```

Or use npm script:

```bash
npm run test:setup && npm test
```

## ❌ Common Errors and Fixes

### Error: "Cannot find module '@prisma/client'"
**Fix:**
```bash
npm run db:generate
```

### Error: "Table 'Post' does not exist" or "P2021"
**Fix:**
```bash
DATABASE_URL="file:./test.db" npx prisma migrate deploy
```

### Error: "PrismaClient is not configured"
**Fix:**
```bash
npm run db:generate
```

### Error: "Timeout" or connection errors
**Fix:**
1. Make sure Prisma Client is generated: `npm run db:generate`
2. Make sure test database exists: `ls test.db`
3. If test.db doesn't exist, run: `DATABASE_URL="file:./test.db" npx prisma migrate deploy`

## ✅ Verify Setup

After running setup, verify:

```bash
# Check Prisma Client exists
ls node_modules/.prisma/client

# Check test database exists
ls test.db

# Should see both files
```

## 📝 What Each Command Does

1. **`npm install`** - Installs all dependencies including Jest, Prisma, etc.
2. **`npm run db:generate`** - Generates Prisma Client from schema (REQUIRED!)
3. **`DATABASE_URL="file:./test.db" npx prisma migrate deploy`** - Creates test database with Post table
4. **`npm test`** - Runs all tests

## 🎯 Expected Output

After successful setup:
```
PASS  tests/postService.test.ts
PASS  tests/postController.test.ts
PASS  tests/validation.test.ts

Test Suites: 3 passed, 3 total
Tests:       X passed, X total
```

## 💡 Pro Tip

Add this to your `.bashrc` or `.zshrc` for quick setup:
```bash
alias test-setup="cd /path/to/problem5 && npm run db:generate && DATABASE_URL='file:./test.db' npx prisma migrate deploy"
```

Then just run: `test-setup && npm test`

