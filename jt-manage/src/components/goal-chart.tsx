"use client";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Checkin } from "@prisma/client";

interface Props {
  goalId: number;
  checkins: Checkin[];
  targetValue: number;
  unit: string;
}

export default function GoalChart({ checkins, targetValue, unit }: Props) {
  const data = checkins.map((c) => ({
    date: c.date.toString().slice(0, 10),
    value: c.value,
    target: targetValue,
  }));
  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="value" stroke="#2563eb" name={`Факт (${unit})`} />
          <Line type="monotone" dataKey="target" stroke="#f97316" name="Цель" strokeDasharray="5 5" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
