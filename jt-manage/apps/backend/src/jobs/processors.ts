import { Worker } from "bullmq";
import { reminderQueue, behindQueue, reportQueue } from "./queue";
import { APP_CONFIG } from "../config";
import { prisma } from "../db";
import { calculateDailyProgress } from "../services/progress.service";
import { sendBotMessage } from "../services/notifications.service";
import { findGoalsEndingToday, generateGoalReport } from "../services/reports.service";
import { today } from "../utils/dates";

export function startWorkers() {
  new Worker(
    reminderQueue.name,
    async () => {
      const users = await prisma.user.findMany({ where: { isActive: true }, include: { goals: { where: { isArchived: false } } } });
      const date = today().toISODate();
      for (const user of users) {
        const hasEntry = await prisma.goalEntry.findFirst({
          where: { userId: user.id, entryDate: new Date(date) },
        });
        if (!hasEntry) {
          await sendBotMessage(user.telegramUserId, `Напоминание: отметьте прогресс за ${date}`);
        }
      }
    },
    { connection: { url: APP_CONFIG.redisUrl } }
  );

  new Worker(
    behindQueue.name,
    async () => {
      const goals = await prisma.goal.findMany({ where: { isArchived: false }, include: { entries: true, user: true } });
      for (const goal of goals) {
        const progress = calculateDailyProgress(goal, goal.entries);
        if (progress.isBehind) {
          await sendBotMessage(goal.user.telegramUserId, `Есть отставание по цели "${goal.title}"`);
        }
      }
    },
    { connection: { url: APP_CONFIG.redisUrl } }
  );

  new Worker(
    reportQueue.name,
    async () => {
      const ending = await findGoalsEndingToday();
      for (const goal of ending) {
        const report = await generateGoalReport(goal.id);
        await sendBotMessage(goal.userId, `Период завершён по цели "${goal.title}"`);
        await sendBotMessage(goal.userId, JSON.stringify(report.reportJson));
      }
    },
    { connection: { url: APP_CONFIG.redisUrl } }
  );
}
