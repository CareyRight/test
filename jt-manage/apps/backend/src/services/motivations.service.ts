import { prisma } from "../db";
import { DateTime } from "luxon";

export async function getTodayMotivation() {
  const list = await prisma.motivation.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  if (!list.length) return { text: "Продолжайте движение!" };
  const index = DateTime.now().ordinal % list.length;
  return list[index];
}
