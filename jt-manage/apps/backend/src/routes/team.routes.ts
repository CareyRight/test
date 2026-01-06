import { Router } from "express";
import { authenticate } from "../auth/middleware";
import { prisma } from "../db";
import { calculateDailyProgress } from "../services/progress.service";
import { today } from "../utils/dates";

const router = Router();

router.get("/dashboard", authenticate, async (req, res) => {
  const user = (req as any).user;
  const members = await prisma.user.findMany({
    where: { teamId: user.teamId, isActive: true },
    include: { goals: { where: { isArchived: false }, include: { entries: true } } },
  });

  const list = members.map((member) => {
    const goalStats = member.goals.map((goal) => calculateDailyProgress(goal, goal.entries));
    const overallProgress = goalStats.length
      ? goalStats.reduce((acc, g) => acc + g.actualProgress, 0) / goalStats.length
      : 0;
    const isBehind = goalStats.some((g) => g.isBehind);
    return {
      id: member.id,
      displayName: member.displayName,
      activeGoalsCount: member.goals.length,
      overallProgressPercent: Math.round(overallProgress * 100),
      lastActivityDate: member.lastActivityAt ?? member.createdAt,
      status: isBehind ? "BEHIND" : "ON_TRACK",
    };
  });

  res.json(list);
});

router.get("/me", authenticate, async (req, res) => {
  const user = (req as any).user;
  const me = await prisma.user.findUnique({ where: { id: user.userId } });
  res.json(me);
});

router.get("/motivation/today", async (_req, res) => {
  const todayIndex = today().ordinal;
  const motivations = await prisma.motivation.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  const item = motivations.length ? motivations[todayIndex % motivations.length] : { text: "Продолжайте движение!" };
  res.json(item);
});

export default router;
