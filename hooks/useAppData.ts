"use client";

import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { DEFAULT_APP_DATA, STORAGE_KEY, mergeAppData } from "@/lib/defaults";
import type { AppData, BillHistoryItem, GlobalSettings, Room } from "@/lib/types";

export function useAppData() {
  const { value, setValue, isReady } = useLocalStorage<AppData>(
    STORAGE_KEY,
    DEFAULT_APP_DATA,
  );

  const data = useMemo(
    () => (isReady ? mergeAppData(value) : DEFAULT_APP_DATA),
    [isReady, value],
  );

  const update = useCallback(
    (patch: Partial<AppData> | ((prev: AppData) => AppData)) => {
      setValue((prev) => {
        const merged = mergeAppData(prev);
        return typeof patch === "function"
          ? patch(merged)
          : { ...merged, ...patch };
      });
    },
    [setValue],
  );

  const setSettings = useCallback(
    (settings: GlobalSettings | ((prev: GlobalSettings) => GlobalSettings)) => {
      update((prev) => ({
        ...prev,
        settings:
          typeof settings === "function"
            ? settings(prev.settings)
            : settings,
      }));
    },
    [update],
  );

  const upsertRoom = useCallback(
    (room: Room) => {
      update((prev) => {
        const exists = prev.rooms.some((r) => r.id === room.id);
        const rooms = exists
          ? prev.rooms.map((r) => (r.id === room.id ? room : r))
          : [...prev.rooms, room];
        return {
          ...prev,
          rooms,
          selectedRoomId: prev.selectedRoomId ?? room.id,
        };
      });
    },
    [update],
  );

  const deleteRoom = useCallback(
    (id: string) => {
      update((prev) => {
        const rooms = prev.rooms.filter((r) => r.id !== id);
        const selectedRoomId =
          prev.selectedRoomId === id
            ? (rooms[0]?.id ?? null)
            : prev.selectedRoomId;
        return { ...prev, rooms, selectedRoomId };
      });
    },
    [update],
  );

  const addHistory = useCallback(
    (item: BillHistoryItem) => {
      update((prev) => ({
        ...prev,
        history: [item, ...prev.history].slice(0, 50),
      }));
    },
    [update],
  );

  const replaceAll = useCallback(
    (next: AppData) => {
      setValue(mergeAppData(next));
    },
    [setValue],
  );

  return {
    data,
    isReady,
    update,
    setSettings,
    upsertRoom,
    deleteRoom,
    addHistory,
    replaceAll,
  };
}
