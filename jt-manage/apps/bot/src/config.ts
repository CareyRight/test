import dotenv from "dotenv";
dotenv.config();

export const BOT_CONFIG = {
  token: process.env.TELEGRAM_BOT_TOKEN ?? "",
  webAppUrl: process.env.TELEGRAM_WEBAPP_URL ?? "http://localhost:3000",
  backendUrl: process.env.BACKEND_BASE_URL ?? "http://localhost:4000",
};
