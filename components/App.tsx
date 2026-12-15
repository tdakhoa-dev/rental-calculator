"use client";

import { useCallback, useState } from "react";
import { Home } from "lucide-react";
import { useAppData } from "@/hooks/useAppData";
import type { BillHistoryItem } from "@/lib/types";
import { BottomNav, type AppView } from "./BottomNav";
import { CalculatorView } from "./CalculatorView";
import { SettingsView } from "./SettingsView";
import { Toast } from "./Toast";

export function App() {
  const {
    data,
    isReady,
    update,
    setSettings,
    upsertRoom,
    deleteRoom,
    addHistory,
    replaceAll,
  } = useAppData();
  const [view, setView] = useState<AppView>("calculator");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const handleFinalize = useCallback(
    (roomId: string, newElec: number, item: BillHistoryItem) => {
      addHistory(item);
      update((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === roomId ? { ...r, lastElectricity: newElec } : r,
        ),
      }));
    },
    [addHistory, update],
  );

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-md bg-slate-50 shadow-xl sm:min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-slate-50/90 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Home className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-900">
              Tính tiền nhà trọ
            </h1>
            <p className="text-[11px] text-slate-500">
              {view === "calculator"
                ? "Tính bill & copy tin nhắn Zalo"
                : "Phòng, đơn giá và sao lưu"}
            </p>
          </div>
        </div>
      </header>

      <main className="px-4 pb-28 pt-4">
        {!isReady ? (
          <div className="space-y-3">
            <div className="h-10 animate-pulse rounded-full bg-slate-200" />
            <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          </div>
        ) : view === "calculator" ? (
          <CalculatorView
            data={data}
            onSelectRoom={(id) => update({ selectedRoomId: id })}
            onFinalize={handleFinalize}
            onToast={showToast}
            onStyleChange={(messageStyle) => setSettings((s) => ({ ...s, messageStyle }))}
          />
        ) : (
          <SettingsView
            data={data}
            onSettingsChange={(patch) =>
              setSettings((s) => ({ ...s, ...patch }))
            }
            onUpsertRoom={upsertRoom}
            onDeleteRoom={deleteRoom}
            onImport={replaceAll}
            onToast={showToast}
          />
        )}
      </main>

      <BottomNav view={view} onChange={setView} />
      <Toast message={toast} />
    </div>
  );
}
