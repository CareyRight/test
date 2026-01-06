import { Goal, GoalEntry } from "@prisma/client";
import { daysBetweenInclusive, today } from "../utils/dates";

export function calculateDailyProgress(goal: Goal, entries: GoalEntry[]) {
  const byDate = new Map(entries.map((e) => [e.entryDate.toISOString().slice(0, 10), e]));
  const now = today();
  let hasRecent = false;
  const totalDays = daysBetweenInclusive(goal.startDate, goal.endDate);
  const start = new Date(goal.startDate);
  const startTime = start.getTime();
  const daysElapsed = Math.min(
    Math.floor((now.toJSDate().getTime() - startTime) / (1000 * 60 * 60 * 24)) + 1,
    totalDays
  );
  const progressByDay: number[] = [];

  for (let i = 0; i < daysElapsed; i++) {
    const date = new Date(startTime + i * 86400000);
    const key = date.toISOString().slice(0, 10);
    const entry = byDate.get(key);
    let value = 0;
    if (goal.trackingType === "CHECK") {
      value = entry?.valueCheck ? 1 : 0;
    } else if (goal.trackingType === "NUMERIC") {
      if (goal.dailyTarget && entry?.valueNumeric != null) {
        value = Math.min(Number(entry.valueNumeric) / Number(goal.dailyTarget), 1);
      } else if (entry?.valueNumeric != null) {
        value = 1;
      }
    }
    progressByDay.push(value);
    if (i >= daysElapsed - 2 && value > 0) {
      hasRecent = true;
    }
  }

  const actualProgress = progressByDay.reduce((a, b) => a + b, 0) / daysElapsed;
  const expectedProgress = Math.min(1, daysElapsed / totalDays);
  const isBehind = !hasRecent || actualProgress < expectedProgress - 0.15;

  return { actualProgress, expectedProgress, isBehind, daysElapsed, totalDays };
}
