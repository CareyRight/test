import { Bot } from "grammy";
import { BOT_CONFIG } from "./config";
import { registerCommands } from "./commands";
import { handleJoin } from "./flows/joinRequest.flow";
import { handleAdmin } from "./flows/admin.flow";
import dotenv from "dotenv";

dotenv.config();

const bot = new Bot(BOT_CONFIG.token);
registerCommands(bot);

bot.command("join", handleJoin);
bot.command("admin", handleAdmin);

bot.start();
