import React from "react";
import Button from "./Button";

interface GoalCardProps {
  title: string;
  progress: number;
  status: string;
  onCheck?: () => void;
}

export default function GoalCard({ title, progress, status, onCheck }: GoalCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-slate-500">{status}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">{Math.round(progress * 100)}%</div>
          {onCheck && (
            <Button className="mt-2" onClick={onCheck}>
              Отметить
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
