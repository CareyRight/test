import { reminderQueue, behindQueue, reportQueue } from "./queue";
import { today } from "../utils/dates";

export async function enqueueDailyJobs() {
  const now = today();
  await reminderQueue.add("dailyReminder", { date: now.toISODate() });
  await behindQueue.add("behindCheck", { date: now.toISODate() });
  await reportQueue.add("generateReports", { date: now.toISODate() });
}
