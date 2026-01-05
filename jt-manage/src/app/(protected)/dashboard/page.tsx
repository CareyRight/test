import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { lagForGoal } from "@/lib/progress";
import { revalidatePath } from "next/cache";
import { startOfDay } from "date-fns";

async function submitCheckin(goalId: number, value: number) {
  "use server";
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const goal = await prisma.goal.findFirst({ where: { id: goalId, userId: Number(session.user.id) } });
  if (!goal) throw new Error("Goal not found");
  const today = startOfDay(new Date());
  await prisma.checkin.upsert({
    where: { goalId_date: { goalId, date: today } },
    create: { goalId, date: today, value },
    update: { value },
  });
  revalidatePath("/dashboard");
  revalidatePath(`/goals/${goalId}`);
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) return null;
  const groupId = (session.user as any).groupId;
  const user = await prisma.user.findUnique({
    where: { id: Number(session.user.id) },
    include: {
      goals: { where: { active: true }, include: { checkins: true } },
      group: { include: { users: true } },
    },
  });

  const quoteCount = await prisma.quote.count();
  const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const quote = quoteCount
    ? await prisma.quote.findFirst({ skip: dayOfYear % quoteCount })
    : null;

  const lagging = user?.goals.filter((goal) => lagForGoal(goal as any, (goal as any).checkins) > 0) || [];
  const groupUsers = await prisma.user.findMany({ where: { groupId }, include: { goals: { where: { active: true }, include: { checkins: true } } } });

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">Привет, {user?.name}</h1>
        <p className="text-sm text-slate-600">{quote?.text ?? "Добавьте цитаты, чтобы увидеть мотивацию."}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {user?.goals.map((goal) => {
          const lag = lagForGoal(goal as any, (goal as any).checkins);
          const actual = (goal as any).checkins.reduce((sum: number, c: any) => sum + c.value, 0);
          const expected = actual + lag;
          const percent = expected > 0 ? Math.min(100, Math.round((actual / expected) * 100)) : 0;
          return (
            <div key={goal.id} className="rounded-lg border bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{goal.title}</h3>
                  <p className="text-sm text-slate-600">{goal.description}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${lag > 0 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-700"}`}>
                  {lag > 0 ? "Отстаёшь" : "В норме"}
                </span>
              </div>
              <div className="mt-3 text-sm text-slate-700">Прогресс: {actual}/{expected || goal.targetValue} {goal.unit} ({percent}%)</div>
              <form className="mt-4 flex items-center gap-2" action={async (formData) => {
                const value = Number(formData.get("value"));
                await submitCheckin(goal.id, value);
              }}>
                <input name="value" type="number" step="0.1" className="w-24 rounded border px-3 py-2" placeholder="Сегодня" required />
                <button type="submit" className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white">Отметить</button>
              </form>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg bg-white p-4 shadow">
        <h2 className="text-xl font-semibold">Группа</h2>
        <div className="mt-2 space-y-2">
          {groupUsers.map((member) => {
            const lagMember = member.goals.some((g) => lagForGoal(g as any, (g as any).checkins) > 0);
            return (
              <div key={member.id} className="flex items-center justify-between rounded border p-2 text-sm">
                <span>{member.name}</span>
                <span className={`rounded px-2 py-1 ${lagMember ? "bg-red-100 text-red-600" : "bg-green-100 text-green-700"}`}>
                  {lagMember ? "Отстаёт" : "В норме"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
