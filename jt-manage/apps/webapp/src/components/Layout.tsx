import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Team Goals</h1>
          <div className="text-sm text-slate-500">Минимальный Telegram WebApp</div>
        </header>
        {children}
      </div>
    </div>
  );
}
