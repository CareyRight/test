import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { redirect } from "next/navigation";
import { z } from "zod";

const userSchema = z.object({ name: z.string(), login: z.string(), password: z.string().min(6) });

async function createUser(formData: FormData) {
  "use server";
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") throw new Error("Forbidden");
  const parsed = userSchema.safeParse({
    name: formData.get("name"),
    login: formData.get("login"),
    password: formData.get("password"),
  });
  if (!parsed.success) throw new Error("Invalid");
  const hash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      login: parsed.data.login,
      passwordHash: hash,
      role: "MEMBER",
      groupId: (session.user as any).groupId,
    },
  });
  redirect("/admin");
}

async function resetPassword(userId: number) {
  "use server";
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") throw new Error("Forbidden");
  const tempPassword = Math.random().toString(36).slice(2, 8);
  const hash = await bcrypt.hash(tempPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: hash } });
  return tempPassword;
}

export default async function AdminPage() {
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") return redirect("/dashboard");
  const group = await prisma.group.findUnique({
    where: { id: (session.user as any).groupId },
    include: { users: true },
  });
  const users = await prisma.user.findMany({
    where: { groupId: (session.user as any).groupId },
    include: { goals: { include: { checkins: { orderBy: { createdAt: "desc" }, take: 1 } } } },
  });

  return (
    <div className="space-y-6">
      <div className="rounded bg-white p-4 shadow">
        <h1 className="text-2xl font-bold">Админ-панель</h1>
        <p className="text-sm text-slate-600">
          Мест занято: {group?.users.length ?? 0} / {group?.maxMembers}
        </p>
      </div>
      <div className="rounded bg-white p-4 shadow">
        <h2 className="text-lg font-semibold">Создать пользователя</h2>
        <form action={createUser} className="mt-3 grid gap-3 md:grid-cols-3">
          <input name="name" placeholder="Имя" className="rounded border px-3 py-2" required />
          <input name="login" placeholder="Логин" className="rounded border px-3 py-2" required />
          <input name="password" placeholder="Временный пароль" className="rounded border px-3 py-2" required />
          <button className="rounded bg-primary px-3 py-2 text-white md:col-span-3">Создать</button>
        </form>
      </div>
      <div className="rounded bg-white p-4 shadow">
        <h2 className="text-lg font-semibold">Пользователи</h2>
        <div className="mt-2 space-y-2">
          {users.map((u) => (
            <div key={u.id} className="flex flex-col gap-2 rounded border p-2 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="font-semibold">{u.name}</div>
                <div className="text-xs text-slate-600">Логин: {u.login}</div>
                <div className="text-xs text-slate-600">
                  Последний check-in: {u.goals.flatMap((g) => g.checkins)[0]?.createdAt?.toISOString().slice(0, 10) || "--"}
                </div>
              </div>
              <form
                action={async () => {
                  const temp = await resetPassword(u.id);
                  console.log("Новый пароль для", u.login, temp);
                }}
              >
                <button className="rounded bg-slate-800 px-3 py-2 text-white">Сбросить пароль</button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
