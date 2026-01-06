import Layout from "../components/Layout";
import Button from "../components/Button";
import { loginWithTelegram } from "../lib/auth";
import { useState } from "react";

export default function LoginPage() {
  const [message, setMessage] = useState<string>("");
  const handleLogin = async () => {
    const data = await loginWithTelegram();
    setMessage(data.membershipStatus === "APPROVED" ? "Успешный вход" : "Заявка отправлена" );
  };
  return (
    <Layout>
      <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-900">
        <h2 className="text-xl font-semibold mb-3">Вход через Telegram</h2>
        <Button onClick={handleLogin}>Открыть приложение</Button>
        {message && <p className="mt-3 text-sm text-slate-500">{message}</p>}
      </div>
    </Layout>
  );
}
