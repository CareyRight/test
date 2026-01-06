import Layout from "../components/Layout";

export default function ReportsPage() {
  const reports = [
    { id: 1, title: "Чтение", period: "01-30", progress: 0.8 },
    { id: 2, title: "Пробежка", period: "01-30", progress: 0.5 },
  ];
  return (
    <Layout>
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Отчёты</h2>
        {reports.map((r) => (
          <div key={r.id} className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{r.title}</div>
                <div className="text-sm text-slate-500">Период {r.period}</div>
              </div>
              <div className="text-xl font-bold">{Math.round(r.progress * 100)}%</div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
