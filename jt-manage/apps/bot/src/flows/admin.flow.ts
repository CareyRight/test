import { Context } from "grammy";
import { listPendingRequests } from "../api/backendClient";

export async function handleAdmin(ctx: Context) {
  const token = process.env.ADMIN_TOKEN || "";
  const requests = await listPendingRequests(token);
  const text = requests.length
    ? requests.map((r: any) => `${r.displayName} (${r.telegramUserId})`).join("\n")
    : "Нет новых заявок";
  await ctx.reply(text);
}
