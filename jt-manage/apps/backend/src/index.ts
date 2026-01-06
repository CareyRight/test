import express from "express";
import cors from "cors";
import helmet from "helmet";
import { APP_CONFIG } from "./config";
import authRoutes from "./routes/auth.routes";
import teamRoutes from "./routes/team.routes";
import joinRequestRoutes from "./routes/joinRequests.routes";
import goalsRoutes from "./routes/goals.routes";
import entriesRoutes from "./routes/entries.routes";
import reportsRoutes from "./routes/reports.routes";
import adminRoutes from "./routes/admin.routes";
import { startWorkers } from "./jobs/processors";
import { enqueueDailyJobs } from "./jobs/schedulers";

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/api/auth", authRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/join-requests", joinRequestRoutes);
app.use("/api/goals", goalsRoutes);
app.use("/api/goals", entriesRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(APP_CONFIG.port, () => {
  console.log(`Backend running on port ${APP_CONFIG.port}`);
  startWorkers();
  enqueueDailyJobs().catch(console.error);
});
