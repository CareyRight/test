import { Router } from "express";
import { prisma } from "../db";
import { authenticate, requireAdmin } from "../auth/middleware";

const router = Router();

router.get("/join-requests", authenticate, requireAdmin, async (req, res) => {
  const { status } = req.query as { status?: string };
  const requests = await prisma.joinRequest.findMany({
    where: { status: (status as any) ?? "PENDING" },
    orderBy: { createdAt: "desc" },
  });
  res.json(requests);
});

router.post("/join-requests/:id/approve", authenticate, requireAdmin, async (req, res) => {
  const id = req.params.id;
  const existing = await prisma.joinRequest.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ message: "Request not found" });

  const count = await prisma.user.count({ where: { teamId: existing.teamId } });
  const team = await prisma.team.findUnique({ where: { id: existing.teamId } });
  if (team && count >= team.maxMembers) return res.status(400).json({ message: "Team is full" });

  const user = await prisma.user.upsert({
    where: { telegramUserId: existing.telegramUserId },
    update: { role: "MEMBER", teamId: existing.teamId, displayName: existing.displayName },
    create: {
      telegramUserId: existing.telegramUserId,
      displayName: existing.displayName,
      role: "MEMBER",
      teamId: existing.teamId,
    },
  });

  await prisma.joinRequest.update({
    where: { id },
    data: { status: "APPROVED", decidedAt: new Date(), decidedByUserId: (req as any).user.userId },
  });

  res.json(user);
});

router.post("/join-requests/:id/reject", authenticate, requireAdmin, async (req, res) => {
  const id = req.params.id;
  const existing = await prisma.joinRequest.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ message: "Request not found" });
  const updated = await prisma.joinRequest.update({
    where: { id },
    data: { status: "REJECTED", decidedAt: new Date(), decidedByUserId: (req as any).user.userId },
  });
  res.json(updated);
});

export default router;
