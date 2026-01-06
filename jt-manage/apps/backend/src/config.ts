import dotenv from "dotenv";

dotenv.config();

export const APP_CONFIG = {
  port: parseInt(process.env.BACKEND_PORT ?? "4000", 10),
  databaseUrl: process.env.DATABASE_URL ?? "",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  jwtSecret: process.env.TELEGRAM_WEBAPP_SECRET ?? "secret",
  botToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
  baseUrl: process.env.BACKEND_BASE_URL ?? "http://localhost:4000",
  timezone: process.env.APP_TIMEZONE ?? "America/New_York",
  adminIds: (process.env.TELEGRAM_BOT_ADMIN_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean),
};
