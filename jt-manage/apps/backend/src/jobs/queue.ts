import { Queue } from "bullmq";
import { APP_CONFIG } from "../config";

export const reminderQueue = new Queue("reminders", { connection: { url: APP_CONFIG.redisUrl } });
export const behindQueue = new Queue("behind", { connection: { url: APP_CONFIG.redisUrl } });
export const reportQueue = new Queue("reports", { connection: { url: APP_CONFIG.redisUrl } });
