import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { lagForGoal } from "@/lib/progress";

export default async function GoalsPage() {
  const session = await auth();
  if (!session?.user) return null;
  const goals = await prisma.goal.findMany({
    where: { userId: Number(session.user.id) },
    include: { checkins: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Мои цели</h1>
        <Link href="/goals/new" className="rounded bg-primary px-3 py-2 text-white">
          + Добавить
        </Link>
      </div>
      <div className="space-y-3">
        {goals.map((goal) => {
          const lag = lagForGoal(goal as any, (goal as any).checkins);
          return (
            <Link
              key={goal.id}
              href={`/goals/${goal.id}`}
              className="flex items-center justify-between rounded border bg-white p-4 shadow-sm"
            >
              <div>
                <div className="text-lg font-semibold">{goal.title}</div>
                <div className="text-sm text-slate-600">{goal.description}</div>
              </div>
              <span className={`rounded px-2 py-1 text-xs ${lag > 0 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-700"}`}>
                {lag > 0 ? "Отстаёшь" : "В норме"}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
