import React from "react";

export default function MotivationCard({ text }: { text: string }) {
  return (
    <div className="rounded-xl bg-gradient-to-r from-indigo-500 to-sky-500 p-4 text-white shadow-md">
      <div className="text-sm uppercase tracking-wide">Мотивация дня</div>
      <div className="text-lg font-semibold mt-1">{text}</div>
    </div>
  );
}
