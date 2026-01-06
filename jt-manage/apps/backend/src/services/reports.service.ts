import { prisma } from "../db";
import { calculateDailyProgress } from "./progress.service";
import { today } from "../utils/dates";

export async function generateGoalReport(goalId: string) {
  const goal = await prisma.goal.findUnique({ where: { id: goalId }, include: { entries: true, user: true } });
  if (!goal) throw new Error("Goal not found");
  const progress = calculateDailyProgress(goal, goal.entries);
  const report = await prisma.goalReport.upsert({
    where: { goalId_startDate_endDate: { goalId, startDate: goal.startDate, endDate: goal.endDate } },
    update: { reportJson: progress },
    create: {
      goalId,
      userId: goal.userId,
      startDate: goal.startDate,
      endDate: goal.endDate,
      reportJson: progress,
    },
  });
  return report;
}

export async function listReports(goalId?: string, userId?: string) {
  return prisma.goalReport.findMany({
    where: { goalId, userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getReport(id: string) {
  return prisma.goalReport.findUnique({ where: { id } });
}

export async function findGoalsEndingToday() {
  const now = today().toJSDate();
  return prisma.goal.findMany({ where: { endDate: now } });
}
