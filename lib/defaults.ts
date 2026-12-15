import { DEFAULT_MESSAGE_TEMPLATE } from "./bill";
import type { AppData, GlobalSettings, Room } from "./types";

export const STORAGE_KEY = "nha-tro-data-v2";

export const DEFAULT_SETTINGS: GlobalSettings = {
  electricityRate: 4000,
  waterRatePerPerson: 50000,
  wifiRatePerPerson: 50000,
  messageTemplate: DEFAULT_MESSAGE_TEMPLATE,
};

export const DEFAULT_ROOMS: Room[] = [
  {
    id: "room-1",
    name: "Phòng 1",
    baseRent: 3_500_000,
    defaultPeople: 2,
    lastElectricity: 1240,
  },
  {
    id: "room-2",
    name: "Phòng 2",
    baseRent: 3_900_000,
    defaultPeople: 2,
    lastElectricity: 1362,
  },
  {
    id: "room-3",
    name: "Phòng 3",
    baseRent: 4_200_000,
    defaultPeople: 3,
    lastElectricity: 2105,
  },
  {
    id: "room-4",
    name: "Phòng 4",
    baseRent: 3_200_000,
    defaultPeople: 1,
    lastElectricity: 880,
  },
  {
    id: "room-5",
    name: "Phòng 5",
    baseRent: 4_500_000,
    defaultPeople: 2,
    lastElectricity: 1750,
  },
];

export const DEFAULT_APP_DATA: AppData = {
  settings: DEFAULT_SETTINGS,
  rooms: DEFAULT_ROOMS,
  history: [],
  selectedRoomId: DEFAULT_ROOMS[0].id,
};

export function mergeAppData(raw: unknown): AppData {
  if (!raw || typeof raw !== "object") return DEFAULT_APP_DATA;
  const o = raw as Partial<AppData>;
  const settings: GlobalSettings = {
    ...DEFAULT_SETTINGS,
    ...(o.settings as Partial<GlobalSettings> | undefined),
  };
  if (!settings.messageTemplate?.trim()) {
    settings.messageTemplate = DEFAULT_MESSAGE_TEMPLATE;
  }
  const rooms = Array.isArray(o.rooms) ? o.rooms : DEFAULT_ROOMS;
  const history = Array.isArray(o.history)
    ? o.history.map((item) => ({
        ...item,
        billingMonth:
          item.billingMonth ||
          (typeof item.date === "string" ? item.date.slice(0, 7) : ""),
      }))
    : [];
  const selectedRoomId =
    typeof o.selectedRoomId === "string" &&
    rooms.some((r) => r.id === o.selectedRoomId)
      ? o.selectedRoomId
      : (rooms[0]?.id ?? null);

  return { settings, rooms, history, selectedRoomId };
}
