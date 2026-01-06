import { Router } from "express";
import { authenticate } from "../auth/middleware";
import { prisma } from "../db";
import { periodSchema, resolvePeriod } from "../services/period.service";
import { z } from "zod";

const createGoalSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  trackingType: z.enum(["NUMERIC", "CHECK"]),
  unit: z.string().optional(),
  dailyTarget: z.number().optional(),
  periodUnit: z.enum(["DAYS", "WEEKS", "MONTHS", "YEARS"]),
  periodValue: z.number().int(),
});

const router = Router();

router.get("/", authenticate, async (req, res) => {
  const { active } = req.query as { active?: string };
  const user = (req as any).user;
  const goals = await prisma.goal.findMany({
    where: { userId: user.userId, isArchived: active === "true" ? false : undefined },
    orderBy: { createdAt: "desc" },
  });
  res.json(goals);
});

router.post("/", authenticate, async (req, res) => {
  try {
    const parsed = createGoalSchema.parse(req.body);
    periodSchema.parse({ periodUnit: parsed.periodUnit, periodValue: parsed.periodValue });
    const { startDate, endDate } = resolvePeriod(parsed.periodUnit as any, parsed.periodValue);
    const user = (req as any).user;
    const goal = await prisma.goal.create({
      data: { ...parsed, userId: user.userId, teamId: user.teamId, startDate, endDate },
    });
    res.json(goal);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.patch("/:id", authenticate, async (req, res) => {
  const id = req.params.id;
  const data = req.body;
  const goal = await prisma.goal.update({ where: { id }, data });
  res.json(goal);
});

router.post("/:id/archive", authenticate, async (req, res) => {
  const id = req.params.id;
  const goal = await prisma.goal.update({ where: { id }, data: { isArchived: true } });
  res.json(goal);
});

export default router;
