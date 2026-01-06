import Layout from "../components/Layout";
import MotivationCard from "../components/MotivationCard";
import GoalCard from "../components/GoalCard";
import { STATUSES } from "../lib/constants";

export default function DashboardPage() {
  return (
    <Layout>
      <div className="space-y-4">
        <MotivationCard text="Сделай маленький шаг сегодня — завтра будет легче." />
        <div className="grid gap-3">
          <GoalCard title="Чтение" progress={0.6} status={STATUSES.onTrack} />
          <GoalCard title="Пробежка" progress={0.3} status={STATUSES.behind} />
        </div>
      </div>
    </Layout>
  );
}
