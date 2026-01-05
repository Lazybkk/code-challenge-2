# Testing Setup

## Prerequisites

Before running tests, make sure you have:

1. **Installed dependencies:**
   ```bash
   npm install
   ```

2. **Generated Prisma Client:**
   ```bash
   npm run db:generate
   ```

3. **Created test database (optional - will be created automatically):**
   ```bash
   # The test database will be created automatically when tests run
   # But you can also run migrations if needed:
   DATABASE_URL="file:./test.db" npx prisma migrate deploy
   ```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Test Database

Tests use a separate database file (`test.db`) to avoid interfering with development data.

## Common Issues

### Error: "Cannot find module '@prisma/client'"
**Solution:** Run `npm run db:generate` to generate Prisma Client

### Error: "Table 'Post' does not exist"
**Solution:** The test database will be created automatically, but if you see this error, run:
```bash
DATABASE_URL="file:./test.db" npx prisma migrate deploy
```

### Error: "Timeout"
**Solution:** Tests have a 10-second timeout. If tests are slow, check database connection.

