import { Router } from "express";
import { authenticate } from "../auth/middleware";
import { prisma } from "../db";

const router = Router({ mergeParams: true });

router.get("/:id/entries", authenticate, async (req, res) => {
  const { id } = req.params;
  const { from, to } = req.query as { from?: string; to?: string };
  const entries = await prisma.goalEntry.findMany({
    where: { goalId: id, entryDate: { gte: from ? new Date(from) : undefined, lte: to ? new Date(to) : undefined } },
    orderBy: { entryDate: "asc" },
  });
  res.json(entries);
});

router.put("/:id/entries/:date", authenticate, async (req, res) => {
  const { id, date } = req.params;
  const user = (req as any).user;
  const payload = req.body;
  const goal = await prisma.goal.findUnique({ where: { id } });
  if (!goal) return res.status(404).json({ message: "Goal not found" });
  const data: any = { goalId: id, userId: user.userId, entryDate: new Date(date) };
  if (goal.trackingType === "CHECK") data.valueCheck = payload.valueCheck ?? true;
  if (goal.trackingType === "NUMERIC") data.valueNumeric = payload.valueNumeric;
  const entry = await prisma.goalEntry.upsert({
    where: { goalId_entryDate: { goalId: id, entryDate: new Date(date) } },
    update: data,
    create: data,
  });
  res.json(entry);
});

export default router;
