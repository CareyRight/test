import { Context } from "grammy";
import { createJoinRequest } from "../api/backendClient";

export async function handleJoin(ctx: Context) {
  const user = ctx.from;
  if (!user) return;
  await createJoinRequest(String(user.id), user.first_name || "Новый пользователь");
  await ctx.reply("Заявка отправлена администратору");
}
