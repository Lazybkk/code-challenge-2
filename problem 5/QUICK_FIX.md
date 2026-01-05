# Quick Fix for Test Failures

## Most Common Issues

### 1. Prisma Client Not Generated
```bash
npm run db:generate
```

### 2. Test Database Not Created
```bash
DATABASE_URL="file:./test.db" npx prisma migrate deploy
```

### 3. Run All Setup Commands
```bash
# Complete setup
npm install
npm run db:generate
DATABASE_URL="file:./test.db" npx prisma migrate deploy
npm test
```

## If Tests Still Fail

### Check Error Message
Look for:
- "Cannot find module '@prisma/client'" → Run `npm run db:generate`
- "Table 'Post' does not exist" → Run migrations for test DB
- "P2021" or "does not exist" → Database not migrated

### Manual Test Database Setup
```bash
# 1. Set test database URL
export TEST_DATABASE_URL="file:./test.db"

# 2. Generate Prisma Client
npm run db:generate

# 3. Create test database
DATABASE_URL="file:./test.db" npx prisma migrate deploy

# 4. Run tests
npm test
```

### Verify Setup
```bash
# Check if Prisma Client exists
ls node_modules/.prisma/client

# Check if test database exists
ls test.db

# Check Prisma schema
cat prisma/schema.prisma
```

