export interface GlobalSettings {
  electricityRate: number;
  waterRatePerPerson: number;
  wifiRatePerPerson: number;
  closingPhrase: string;
  messageStyle: "detailed" | "compact";
}

export interface Room {
  id: string;
  name: string;
  baseRent: number;
  defaultPeople: number;
  lastElectricity: number;
  note?: string;
}

export interface BillHistoryItem {
  id: string;
  roomId: string;
  roomName: string;
  date: string;
  oldElec: number;
  newElec: number;
  people: number;
  totalAmount: number;
  generatedText: string;
}

export interface AppData {
  settings: GlobalSettings;
  rooms: Room[];
  history: BillHistoryItem[];
  selectedRoomId: string | null;
}

export interface BillInput {
  roomName: string;
  oldElec: number;
  newElec: number;
  people: number;
  baseRent: number;
  electricityRate: number;
  waterRatePerPerson: number;
  wifiRatePerPerson: number;
  adjustment: number;
  adjustmentReason: string;
  closingPhrase: string;
}

export interface BillBreakdown {
  usedKwh: number;
  elecTotal: number;
  waterTotal: number;
  wifiTotal: number;
  grandTotal: number;
}
