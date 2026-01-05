import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user) return null;
  const notifications = await prisma.notification.findMany({
    where: { userId: Number(session.user.id) },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Уведомления</h1>
      <div className="space-y-2">
        {notifications.map((n) => (
          <div key={n.id} className="rounded border bg-white p-3 shadow-sm">
            <div className="text-sm text-slate-500">{n.createdAt.toISOString().slice(0, 10)}</div>
            <div className="font-semibold">{n.title}</div>
            <div className="text-sm">{n.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
