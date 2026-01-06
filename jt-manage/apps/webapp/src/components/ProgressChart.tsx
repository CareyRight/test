import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface Props {
  data: { day: string; value: number }[];
}

export default function ProgressChart({ data }: Props) {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="day" hide />
          <YAxis domain={[0, 1]} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
          <Tooltip formatter={(v: number) => `${Math.round(v * 100)}%`} />
          <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
