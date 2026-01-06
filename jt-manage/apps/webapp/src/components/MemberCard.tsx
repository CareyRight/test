import React from "react";
import { STATUSES } from "../lib/constants";

interface Props {
  name: string;
  goals: number;
  progress: number;
  status: "ON_TRACK" | "BEHIND";
}

export default function MemberCard({ name, goals, progress, status }: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-semibold">{name}</div>
          <div className="text-sm text-slate-500">Активных целей: {goals}</div>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold">{progress}%</div>
          <div className="text-sm text-slate-500">{status === "BEHIND" ? STATUSES.behind : STATUSES.onTrack}</div>
        </div>
      </div>
    </div>
  );
}
