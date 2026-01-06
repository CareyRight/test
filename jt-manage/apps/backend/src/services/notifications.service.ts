import axios from "axios";
import { APP_CONFIG } from "../config";
import { logger } from "../utils/logger";

export async function sendBotMessage(chatId: string, text: string) {
  if (!APP_CONFIG.botToken) {
    logger.error("Bot token missing, skip message");
    return;
  }
  const url = `https://api.telegram.org/bot${APP_CONFIG.botToken}/sendMessage`;
  await axios.post(url, { chat_id: chatId, text, parse_mode: "HTML" });
}
