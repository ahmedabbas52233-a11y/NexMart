import { describe, it, expect, beforeAll } from "vitest";

let schema: typeof import("@/lib/env").serverEnvSchema;

beforeAll(async () => {
  process.env.SKIP_ENV_VALIDATION = "1";
  schema = (await import("@/lib/env")).serverEnvSchema;
});

describe("DATABASE_URL validation", () => {
  it.each([
    "postgresql://user:pass@localhost:5432/nexmart",
    "postgres://user:pass@db.example.com:5432/nexmart?sslmode=require",
  ])("accepts %s", (url) => {
    expect(schema.shape.DATABASE_URL.safeParse(url).success).toBe(true);
  });

  it.each(["mysql://user@localhost/db", "postgresx://host/db", ""])("rejects %j", (url) => {
    expect(schema.shape.DATABASE_URL.safeParse(url).success).toBe(false);
  });
});
