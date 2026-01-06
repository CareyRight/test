import Layout from "../components/Layout";
import MemberCard from "../components/MemberCard";

export default function TeamPage() {
  const members = [
    { name: "Админ", goals: 2, progress: 80, status: "ON_TRACK" as const },
    { name: "Участник", goals: 1, progress: 55, status: "BEHIND" as const },
  ];
  return (
    <Layout>
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Команда</h2>
        {members.map((m) => (
          <MemberCard key={m.name} name={m.name} goals={m.goals} progress={m.progress} status={m.status} />
        ))}
      </div>
    </Layout>
  );
}
