import { z } from "zod";
import { PeriodUnit } from "@prisma/client";
import { calculatePeriod } from "../utils/dates";

export const periodSchema = z.object({
  periodUnit: z.nativeEnum(PeriodUnit),
  periodValue: z.number().int().min(1),
});

export function resolvePeriod(periodUnit: PeriodUnit, periodValue: number) {
  const limits: Record<PeriodUnit, number> = {
    DAYS: 3650,
    WEEKS: 520,
    MONTHS: 120,
    YEARS: 20,
  };
  if (periodValue > limits[periodUnit]) {
    throw new Error("Недопустимая длительность периода");
  }
  return calculatePeriod(periodUnit, periodValue);
}
