import { DateTime } from "luxon";
import { PeriodUnit } from "@prisma/client";
import { APP_CONFIG } from "../config";

export function today() {
  return DateTime.now().setZone(APP_CONFIG.timezone).startOf("day");
}

export function calculatePeriod(periodUnit: PeriodUnit, periodValue: number) {
  const start = today();
  let end = start;
  switch (periodUnit) {
    case "DAYS":
      end = start.plus({ days: periodValue - 1 });
      break;
    case "WEEKS":
      end = start.plus({ days: periodValue * 7 - 1 });
      break;
    case "MONTHS":
      end = start.plus({ months: periodValue }).minus({ days: 1 });
      break;
    case "YEARS":
      end = start.plus({ years: periodValue }).minus({ days: 1 });
      break;
  }
  return { startDate: start.toJSDate(), endDate: end.toJSDate() };
}

export function daysBetweenInclusive(start: Date, end: Date) {
  const startDt = DateTime.fromJSDate(start);
  const endDt = DateTime.fromJSDate(end);
  return Math.max(1, endDt.diff(startDt, "days").days + 1);
}
