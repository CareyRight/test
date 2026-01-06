import crypto from "crypto";
import { z } from "zod";
import { APP_CONFIG } from "../config";

const telegramInitSchema = z.object({
  initData: z.string(),
});

export function validateTelegramInitData(rawInitData: string) {
  const params = new URLSearchParams(rawInitData);
  const hash = params.get("hash");
  if (!hash) {
    throw new Error("Missing hash");
  }
  params.delete("hash");
  const dataCheckString = Array.from(params.entries())
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("\n");

  const secret = crypto
    .createHmac("sha256", "WebAppData")
    .update(APP_CONFIG.botToken)
    .digest();
  const computedHash = crypto.createHmac("sha256", secret).update(dataCheckString).digest("hex");

  if (computedHash !== hash) {
    throw new Error("Invalid hash");
  }

  const userJson = params.get("user");
  if (!userJson) throw new Error("Missing user");
  const user = JSON.parse(userJson);

  return {
    telegramUserId: String(user.id),
    displayName: user.username || `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "Неизвестный",
  };
}

export function parseTelegramAuth(body: unknown) {
  const parsed = telegramInitSchema.safeParse(body);
  if (!parsed.success) {
    throw new Error("Invalid auth payload");
  }
  return validateTelegramInitData(parsed.data.initData);
}
