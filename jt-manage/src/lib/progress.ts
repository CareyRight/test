import { addDays, isAfter, isWithinInterval, startOfDay } from "date-fns";
import { Goal, Checkin } from "@prisma/client";

export function calculateEndDate(goal: Goal) {
  if (goal.endDate) return goal.endDate;
  const start = startOfDay(goal.startDate);
  switch (goal.periodType) {
    case "WEEK":
      return addDays(start, 6);
    case "MONTH":
      return addDays(start, 29);
    case "YEAR":
      return addDays(start, 364);
    default:
      return addDays(start, 6);
  }
}

function isDayScheduled(goal: Goal, date: Date) {
  const schedule = (goal.scheduleJson as any) as { days?: number[] } | null;
  if (!schedule || !schedule.days || schedule.days.length === 0) return true;
  const weekday = date.getDay();
  return schedule.days.includes(weekday);
}

export function expectedValue(goal: Goal, today = new Date()) {
  const end = calculateEndDate(goal);
  const effectiveEnd = isAfter(today, end) ? end : startOfDay(today);
  let expected = 0;
  for (let d = startOfDay(goal.startDate); !isAfter(d, effectiveEnd); d = addDays(d, 1)) {
    if (isDayScheduled(goal, d)) expected += goal.targetValue;
  }
  return expected;
}

export function actualValue(goal: Goal, checkins: Checkin[], today = new Date()) {
  const end = calculateEndDate(goal);
  return checkins
    .filter((c) => isWithinInterval(c.date, { start: goal.startDate, end: isAfter(today, end) ? end : today }))
    .reduce((sum, c) => sum + c.value, 0);
}

export function lagForGoal(goal: Goal, checkins: Checkin[], today = new Date()) {
  return expectedValue(goal, today) - actualValue(goal, checkins, today);
}
