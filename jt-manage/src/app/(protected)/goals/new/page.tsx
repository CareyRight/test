import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { redirect } from "next/navigation";

const goalSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(3),
  periodType: z.enum(["WEEK", "MONTH", "YEAR"]),
  startDate: z.string(),
  endDate: z.string().optional(),
  unit: z.string().min(1),
  targetValue: z.number().positive(),
  days: z.array(z.number()).optional(),
});

async function createGoal(formData: FormData) {
  "use server";
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const parsed = goalSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    periodType: formData.get("periodType"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate") || undefined,
    unit: formData.get("unit"),
    targetValue: Number(formData.get("targetValue")),
    days: (formData.getAll("days") || []).map((d) => Number(d)).filter((d) => !Number.isNaN(d)),
  });
  if (!parsed.success) throw new Error("Invalid data");
  const payload = parsed.data;
  await prisma.goal.create({
    data: {
      userId: Number(session.user.id),
      title: payload.title,
      description: payload.description,
      periodType: payload.periodType,
      startDate: new Date(payload.startDate),
      endDate: payload.endDate ? new Date(payload.endDate) : null,
      unit: payload.unit,
      targetValue: payload.targetValue,
      scheduleJson: { days: payload.days ?? [] },
      active: true,
    },
  });
  redirect("/goals");
}

export default function NewGoalPage() {
  return (
    <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">Новая цель</h1>
      <form action={createGoal} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Название</label>
          <input name="title" className="mt-1 w-full rounded border px-3 py-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">Описание</label>
          <textarea name="description" className="mt-1 w-full rounded border px-3 py-2" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Тип периода</label>
            <select name="periodType" className="mt-1 w-full rounded border px-3 py-2">
              <option value="WEEK">Неделя</option>
              <option value="MONTH">Месяц</option>
              <option value="YEAR">Год</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Единица</label>
            <input name="unit" className="mt-1 w-full rounded border px-3 py-2" required />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Дата начала</label>
            <input type="date" name="startDate" className="mt-1 w-full rounded border px-3 py-2" required />
          </div>
          <div>
            <label className="block text-sm font-medium">Дата конца (опционально)</label>
            <input type="date" name="endDate" className="mt-1 w-full rounded border px-3 py-2" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium">Целевое значение</label>
          <input type="number" name="targetValue" step="0.1" className="mt-1 w-full rounded border px-3 py-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium">Дни недели (по желанию)</label>
          <div className="mt-1 grid grid-cols-7 gap-2 text-center text-xs font-semibold">
            {["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"].map((d, idx) => (
              <label key={idx} className="flex cursor-pointer flex-col rounded border p-2">
                <input type="checkbox" name="days" value={idx} className="mb-1" />
                {d}
              </label>
            ))}
          </div>
        </div>
        <button type="submit" className="w-full rounded bg-primary px-3 py-2 text-white">Создать</button>
      </form>
    </div>
  );
}
