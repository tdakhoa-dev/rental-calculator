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
        className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 px-2 text-[13px] font-bold leading-tight ${
          active ? "text-emerald-700" : "text-slate-700"
        }`}
      >
        <Icon className="h-6 w-6" />
        {label}
      </button>
    );
  };

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 h-20 w-full max-w-md -translate-x-1/2 border-t-2 border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-full">
        {item("calculator", "Tính tiền nhà", Calculator)}
        {item("settings", "Quản lý phòng & Giá", Settings2)}
      </div>
    </nav>
  );
}
