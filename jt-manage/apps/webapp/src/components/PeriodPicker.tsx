import React from "react";

interface Props {
  value: { unit: string; amount: number };
  onChange: (value: { unit: string; amount: number }) => void;
}

export default function PeriodPicker({ value, onChange }: Props) {
  return (
    <div className="flex gap-2 items-center">
      <input
        type="number"
        className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800"
        value={value.amount}
        min={1}
        onChange={(e) => onChange({ ...value, amount: Number(e.target.value) })}
      />
      <select
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-800"
        value={value.unit}
        onChange={(e) => onChange({ ...value, unit: e.target.value })}
      >
        <option value="DAYS">дней</option>
        <option value="WEEKS">недель</option>
        <option value="MONTHS">месяцев</option>
        <option value="YEARS">лет</option>
      </select>
    </div>
  );
}
