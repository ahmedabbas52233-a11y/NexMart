import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma 7 reads the connection string from here instead of schema.prisma.
// `prisma generate` doesn't connect, so an empty URL is fine there (for
// example in CI before the database is up).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
