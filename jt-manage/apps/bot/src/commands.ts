import { Context } from "grammy";
import { BOT_CONFIG } from "./config";
import { backend } from "./api/backendClient";

export function registerCommands(bot: any) {
  bot.command("start", async (ctx: Context) => {
    await ctx.reply(
      "Team Goals бот\nВыберите действие",
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "Открыть приложение", web_app: { url: BOT_CONFIG.webAppUrl } },
              { text: "Отправить заявку", callback_data: "join" },
            ],
          ],
        },
      }
    );
  });

  bot.callbackQuery("join", async (ctx: any) => {
    const user = ctx.from;
    await backend.post("/join-requests", {
      telegramUserId: user?.id,
      displayName: user?.first_name,
    });
    await ctx.answerCallbackQuery();
    await ctx.reply("Заявка на вступление отправлена");
  });
}
