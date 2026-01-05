import { PrismaClient } from '@prisma/client';

// Use separate test database
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.TEST_DATABASE_URL || 'file:./test.db',
    },
  },
});

// Global setup - runs once before all tests
beforeAll(async () => {
  try {
    // Ensure database is ready
    await prisma.$connect();
    // Clean up any existing data
    await prisma.post.deleteMany();
  } catch (error: any) {
    // If table doesn't exist, that's okay - migrations will create it
    if (error.code !== 'P2021' && !error.message?.includes('does not exist')) {
      console.error('Setup error:', error);
    }
  }
});

// Global teardown - runs once after all tests
afterAll(async () => {
  try {
    await prisma.post.deleteMany();
  } catch (error) {
    // Ignore cleanup errors
  }
  await prisma.$disconnect();
});

export { prisma };
