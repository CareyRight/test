import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lagForGoal } from "@/lib/progress";
import { startOfDay } from "date-fns";

export async function GET() {
  const today = startOfDay(new Date());
  const users = await prisma.user.findMany({
    include: {
      goals: {
        where: { active: true },
        include: { checkins: true },
      },
    },
  });

  for (const user of users) {
    const isLagging = user.goals.some((goal) => lagForGoal(goal as any, (goal as any).checkins));
    if (isLagging) {
      const existing = await prisma.notification.findFirst({
        where: {
          userId: user.id,
          type: "lagging",
          createdAt: { gte: today },
        },
      });
      if (!existing) {
        await prisma.notification.create({
          data: {
            userId: user.id,
            type: "lagging",
            title: "Есть отставание",
            body: "Вы отстаете от плана по одной или нескольким целям.",
          },
        });
      }
    }
  }

  const count = await prisma.quote.count();
  const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const quoteIndex = count > 0 ? dayOfYear % count : 0;
  const quote = count > 0 ? await prisma.quote.findFirst({ skip: quoteIndex }) : null;

  return NextResponse.json({ status: "ok", quote });
}
