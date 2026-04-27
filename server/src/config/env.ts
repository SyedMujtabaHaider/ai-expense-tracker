import { z } from "zod";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().min(1).default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default("7d"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  CORS_ORIGIN: z.string().min(1).default("http://localhost:5173"),

  AI_PROVIDER: z.enum(["openai", "groq"]).default("openai"),

  AI_API_KEY: z
    .preprocess((val: unknown) => {
      if (val === undefined || val === null) {
        return undefined;
      }
      if (typeof val === "string" && val.trim() === "") {
        return undefined;
      }
      return val;
    }, z.string().min(20).optional()),

  AI_BASE_URL: z
    .preprocess((val: unknown) => {
      if (val === undefined || val === null) {
        return undefined;
      }
      if (typeof val === "string" && val.trim() === "") {
        return undefined;
      }
      return val;
    }, z.string().url().optional()),
 
  AI_MODEL: z.string().min(1).default("gpt-4o-mini"),
 
  AI_SYSTEM_PROMPT: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

function loadDotEnv(): void {
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "..", ".env"),
  ];

  const firstExisting = candidates.find((p) => fs.existsSync(p));
  if (!firstExisting) {
    return;
  }

  dotenv.config({ path: firstExisting });
}

loadDotEnv();

export const env: Env = envSchema.parse(process.env);

