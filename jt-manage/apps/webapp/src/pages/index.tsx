import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Button from "../components/Button";
import MotivationCard from "../components/MotivationCard";
import GoalCard from "../components/GoalCard";
import { api } from "../lib/api";
import { loginWithTelegram } from "../lib/auth";
import { STATUSES, BUTTONS } from "../lib/constants";

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [membership, setMembership] = useState<string | null>(null);
  const [motivation, setMotivation] = useState<string>("...");
  const [goals, setGoals] = useState<any[]>([]);

  useEffect(() => {
    loginWithTelegram()
      .then((data) => {
        setMembership(data.membershipStatus ?? "NONE");
        if (data.membershipStatus === "APPROVED") {
          api.get("/team/motivation/today").then((res) => setMotivation(res.data.text));
          api.get("/goals?active=true").then((res) => setGoals(res.data));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout>Загрузка...</Layout>;

  if (membership === "NONE") {
    return (
      <Layout>
        <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-900">
          <h2 className="text-xl font-semibold">Вы не состоите в команде</h2>
          <p className="text-slate-600 mt-2">Нажмите, чтобы отправить заявку администратору.</p>
          <Button className="mt-4">{BUTTONS.request}</Button>
        </div>
      </Layout>
    );
  }

  if (membership === "PENDING") {
    return (
      <Layout>
        <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-900">
          <h2 className="text-xl font-semibold">Заявка на вступление отправлена</h2>
          <p className="text-slate-600 mt-2">{STATUSES.pending}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        <MotivationCard text={motivation} />
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Сегодня</h2>
          <Button variant="secondary">{BUTTONS.createGoal}</Button>
        </div>
        <div className="grid gap-3">
          {goals.map((goal) => (
            <GoalCard key={goal.id} title={goal.title} progress={0.2} status={STATUSES.onTrack} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
