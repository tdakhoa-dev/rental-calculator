"use client";

import { useCallback, useState } from "react";
import { useAppData } from "@/hooks/useAppData";
import { currentMonthKey } from "@/lib/format";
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
    replaceAll,
  } = useAppData();
  const [view, setView] = useState<AppView>("calculator");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const handleFinalize = useCallback(
    (roomId: string, newElec: number, item: BillHistoryItem) => {
      update((prev) => {
        const history = [
          item,
          ...prev.history.filter(
            (h) =>
              !(h.roomId === item.roomId && h.billingMonth === item.billingMonth),
          ),
        ].slice(0, 50);
        return {
          ...prev,
          history,
          rooms: prev.rooms.map((r) =>
            r.id === roomId
              ? {
                  ...r,
                  lastElectricity: newElec,
                  lastBilledMonth: item.billingMonth,
                  lastBilledAmount: item.totalAmount,
                }
              : r,
          ),
        };
      });
    },
    [update],
  );

  const handleResetMonth = useCallback(() => {
    const month = currentMonthKey();
    update((prev) => {
      const monthItems = prev.history.filter((h) => h.billingMonth === month);
      return {
        ...prev,
        rooms: prev.rooms.map((room) => {
          const item = monthItems.find((h) => h.roomId === room.id);
          return {
            ...room,
            lastElectricity: item ? item.oldElec : room.lastElectricity,
            lastBilledMonth: undefined,
            lastBilledAmount: undefined,
          };
        }),
        history: prev.history.filter((h) => h.billingMonth !== month),
      };
    });
    showToast("Đã làm mới trạng thái tháng này.");
  }, [showToast, update]);

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-md bg-slate-100 shadow-xl sm:min-h-screen">
      <header className="sticky top-0 z-30 border-b-2 border-slate-200 bg-slate-100/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
        <h1 className="text-xl font-extrabold text-slate-900">
          Tính tiền nhà trọ
        </h1>
        <p className="text-base font-medium text-slate-700">
          {view === "calculator"
            ? "Tính từng phòng, sao chép tin nhắn Zalo"
            : "Cài đặt giá, phòng và sao lưu"}
        </p>
      </header>

      <main className="px-4 pb-28 pt-4">
        {!isReady ? (
          <div className="space-y-3">
            <div className="h-16 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          </div>
        ) : view === "calculator" ? (
          <CalculatorView
            data={data}
            onSelectRoom={(id) => update({ selectedRoomId: id })}
            onFinalize={handleFinalize}
            onResetMonth={handleResetMonth}
            onToast={showToast}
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
