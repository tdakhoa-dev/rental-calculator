"use client";

import { Calculator, Settings2 } from "lucide-react";

export type AppView = "calculator" | "settings";

export function BottomNav({
  view,
  onChange,
}: {
  view: AppView;
  onChange: (view: AppView) => void;
}) {
  const item = (id: AppView, label: string, Icon: typeof Calculator) => {
    const active = view === id;
    return (
      <button
        type="button"
        onClick={() => onChange(id)}
        className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs font-semibold transition ${
          active ? "text-emerald-600" : "text-slate-400"
        }`}
      >
        <Icon className={`h-5 w-5 ${active ? "stroke-[2.4]" : ""}`} />
        {label}
      </button>
    );
  };

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
      <div className="flex">
        {item("calculator", "Tính tiền", Calculator)}
        {item("settings", "Phòng & Cài đặt", Settings2)}
      </div>
    </nav>
  );
}
