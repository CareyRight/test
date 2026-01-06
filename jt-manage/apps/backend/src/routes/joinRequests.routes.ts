import { Router } from "express";
import { prisma } from "../db";
import { APP_CONFIG } from "../config";

const router = Router();

router.post("/", async (req, res) => {
  const { teamId, telegramUserId, displayName } = req.body;
  const targetTeam = teamId ?? (await prisma.team.findFirst())?.id;
  if (!targetTeam) return res.status(400).json({ message: "Team not found" });
  const request = await prisma.joinRequest.upsert({
    where: { teamId_telegramUserId: { teamId: targetTeam, telegramUserId } },
    update: { status: "PENDING", displayName },
    create: { teamId: targetTeam, telegramUserId, displayName },
  });
  res.json(request);
});

router.get("/mine", async (req, res) => {
  const { telegramUserId } = req.query as { telegramUserId?: string };
  if (!telegramUserId) return res.status(400).json({ message: "telegramUserId required" });
  const request = await prisma.joinRequest.findFirst({ where: { telegramUserId }, orderBy: { createdAt: "desc" } });
  res.json(request ?? null);
});

export default router;
