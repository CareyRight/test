import { useRouter } from "next/router";
import Layout from "../../components/Layout";
import ProgressChart from "../../components/ProgressChart";

export default function GoalDetails() {
  const router = useRouter();
  const { id } = router.query;
  const data = Array.from({ length: 10 }).map((_, idx) => ({ day: String(idx + 1), value: Math.random() }));

  return (
    <Layout>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Цель #{id}</h2>
        <ProgressChart data={data} />
        <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900">
          <h3 className="text-lg font-semibold mb-2">Последние отметки</h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {data.slice(-5).map((d) => (
              <li key={d.day} className="flex justify-between">
                <span>День {d.day}</span>
                <span>{Math.round(d.value * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  );
}
