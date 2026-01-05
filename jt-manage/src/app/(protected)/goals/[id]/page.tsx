import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { lagForGoal } from "@/lib/progress";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";

const GoalChart = dynamic(() => import("@/components/goal-chart"), { ssr: false });

export default async function GoalDetails({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return null;
  const goal = await prisma.goal.findFirst({
    where: { id: Number(params.id), userId: Number(session.user.id) },
    include: { checkins: { orderBy: { date: "asc" } } },
  });
  if (!goal) return notFound();
  const lag = lagForGoal(goal as any, (goal as any).checkins);

  return (
    <div className="space-y-4">
      <div className="rounded bg-white p-6 shadow">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{goal.title}</h1>
            <p className="text-slate-600">{goal.description}</p>
          </div>
          <span className={`rounded px-2 py-1 text-xs ${lag > 0 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-700"}`}>
            {lag > 0 ? "Отстаёшь" : "В норме"}
          </span>
        </div>
        <div className="mt-4">
          <GoalChart goalId={goal.id} checkins={goal.checkins} targetValue={goal.targetValue} unit={goal.unit} />
        </div>
      </div>
      <div className="rounded bg-white p-4 shadow">
        <h2 className="text-lg font-semibold">История</h2>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2">Дата</th>
              <th className="py-2">Значение</th>
            </tr>
          </thead>
          <tbody>
            {goal.checkins.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="py-2">{c.date.toISOString().slice(0, 10)}</td>
                <td className="py-2">{c.value} {goal.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
