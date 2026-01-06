import Layout from "../components/Layout";
import Button from "../components/Button";

export default function AdminPage() {
  const requests = [
    { id: 1, name: "Новый участник" },
    { id: 2, name: "Ещё один" },
  ];
  return (
    <Layout>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Заявки на вступление</h2>
        {requests.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900"
          >
            <div>
              <div className="font-semibold">{r.name}</div>
              <div className="text-sm text-slate-500">Заявка ожидает подтверждения</div>
            </div>
            <div className="flex gap-2">
              <Button>Одобрить</Button>
              <Button variant="secondary">Отклонить</Button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
