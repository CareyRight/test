import { Router } from "express";
import { authenticate } from "../auth/middleware";
import { getReport, listReports } from "../services/reports.service";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  const { goalId } = req.query as { goalId?: string };
  const user = (req as any).user;
  const reports = await listReports(goalId, user.userId);
  res.json(reports);
});

router.get("/:id", authenticate, async (req, res) => {
  const report = await getReport(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  res.json(report);
});

export default router;
