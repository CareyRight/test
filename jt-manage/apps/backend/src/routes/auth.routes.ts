import { Router } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../db";
import { parseTelegramAuth } from "../auth/telegramAuth";
import { APP_CONFIG } from "../config";

const router = Router();

router.post("/telegram", async (req, res) => {
  try {
    const { telegramUserId, displayName } = parseTelegramAuth(req.body);
    const user = await prisma.user.findUnique({ where: { telegramUserId } });
    if (!user) {
      return res.json({
        token: null,
        user: null,
        membershipStatus: "NONE",
        suggestedName: displayName,
      });
    }
    const token = jwt.sign({ userId: user.id, teamId: user.teamId, role: user.role }, APP_CONFIG.jwtSecret, {
      expiresIn: "7d",
    });
    await prisma.user.update({ where: { id: user.id }, data: { lastActivityAt: new Date() } });
    res.json({ token, user, membershipStatus: "APPROVED" });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
