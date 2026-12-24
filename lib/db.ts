import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
// Validate all required env vars at startup — fails fast with a clear error
// instead of a cryptic Prisma "database URL not found" crash later.
import "@/lib/env";

/**
 * Prisma Client Singleton Pattern
 * 
 * WHY: In development, hot reloading creates multiple PrismaClient instances,
 * exhausting database connections. This pattern ensures a single instance.
 * 
 * In production, Next.js handles this automatically, but the singleton
 * pattern is still best practice for consistency.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Prisma 7 talks to Postgres through a driver adapter (node-postgres here).
function createClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
