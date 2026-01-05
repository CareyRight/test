import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { actualValue, expectedValue, lagForGoal } from "@/lib/progress";

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user) return null;
  const goals = await prisma.goal.findMany({
    where: { userId: Number(session.user.id), active: true },
    include: { checkins: true },
  });
  const groupUsers = await prisma.user.findMany({
    where: { groupId: (session.user as any).groupId },
    include: { goals: { where: { active: true }, include: { checkins: true } } },
  });

  const summary = goals.map((g) => {
    const expected = expectedValue(g as any);
    const actual = actualValue(g as any, (g as any).checkins);
    return { goal: g, expected, actual, percent: expected ? Math.round((actual / expected) * 100) : 0 };
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Отчеты</h1>
      <div className="rounded bg-white p-4 shadow">
        <h2 className="text-lg font-semibold">Индивидуальные цели</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2">Цель</th>
              <th className="py-2">Ожидание</th>
              <th className="py-2">Факт</th>
              <th className="py-2">% выполнения</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((item) => (
              <tr key={item.goal.id} className="border-t">
                <td className="py-2">{item.goal.title}</td>
                <td className="py-2">{item.expected}</td>
                <td className="py-2">{item.actual}</td>
                <td className="py-2">{item.percent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded bg-white p-4 shadow">
        <h2 className="text-lg font-semibold">Группа</h2>
        <div className="mt-2 space-y-2">
          {groupUsers.map((user) => {
            const goalStatus = user.goals.map((g) => lagForGoal(g as any, (g as any).checkins) > 0);
            const lagging = goalStatus.filter(Boolean).length;
            return (
              <div key={user.id} className="flex items-center justify-between rounded border p-2 text-sm">
                <div>
                  <div className="font-semibold">{user.name}</div>
                  <div className="text-slate-600">Целей в норме: {user.goals.length - lagging}, отстаёт: {lagging}</div>
                </div>
                <span className={`rounded px-2 py-1 ${lagging ? "bg-red-100 text-red-600" : "bg-green-100 text-green-700"}`}>
                  {lagging ? "Есть отставание" : "В норме"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
