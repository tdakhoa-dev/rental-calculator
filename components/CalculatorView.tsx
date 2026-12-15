"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Copy,
  Save,
  Zap,
} from "lucide-react";
import { calculateBill, generateMessage } from "@/lib/bill";
import { copyToClipboard } from "@/lib/clipboard";
import { formatVnd } from "@/lib/format";
import type { AppData, BillHistoryItem } from "@/lib/types";
import { NumberField, Stepper, TextField } from "./fields";

type Props = {
  data: AppData;
  onSelectRoom: (id: string) => void;
  onFinalize: (roomId: string, newElec: number, item: BillHistoryItem) => void;
  onToast: (message: string) => void;
  onStyleChange: (style: "detailed" | "compact") => void;
};

export function CalculatorView({
  data,
  onSelectRoom,
  onFinalize,
  onToast,
  onStyleChange,
}: Props) {
  const room = data.rooms.find((r) => r.id === data.selectedRoomId) ?? null;

  const [newElec, setNewElec] = useState<number | null>(null);
  const [oldElec, setOldElec] = useState(0);
  const [people, setPeople] = useState(1);
  const [baseRent, setBaseRent] = useState(0);
  const [elecRate, setElecRate] = useState(data.settings.electricityRate);
  const [waterRate, setWaterRate] = useState(data.settings.waterRatePerPerson);
  const [wifiRate, setWifiRate] = useState(data.settings.wifiRatePerPerson);
  const [adjustment, setAdjustment] = useState<number | null>(0);
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!room) return;
    setOldElec(room.lastElectricity);
    setPeople(room.defaultPeople);
    setBaseRent(room.baseRent);
    setElecRate(data.settings.electricityRate);
    setWaterRate(data.settings.waterRatePerPerson);
    setWifiRate(data.settings.wifiRatePerPerson);
    setNewElec(null);
    setAdjustment(0);
    setAdjustmentReason("");
    setCopied(false);
    // Only re-seed when the selected room changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id]);

  const adj = adjustment ?? 0;
  // Empty "số điện mới" means not entered yet → treat consumption as 0, not a meter rollback
  const currentNew = newElec ?? oldElec;
  const invalidElec = newElec !== null && newElec < oldElec;

  const input = useMemo(
    () => ({
      roomName: room?.name ?? "",
      oldElec,
      newElec: currentNew,
      people,
      baseRent,
      electricityRate: elecRate,
      waterRatePerPerson: waterRate,
      wifiRatePerPerson: wifiRate,
      adjustment: adj,
      adjustmentReason,
      closingPhrase: data.settings.closingPhrase,
    }),
    [
      room?.name,
      oldElec,
      currentNew,
      people,
      baseRent,
      elecRate,
      waterRate,
      wifiRate,
      adj,
      adjustmentReason,
      data.settings.closingPhrase,
    ],
  );

  const breakdown = useMemo(() => calculateBill(input), [input]);
  const message = useMemo(
    () => generateMessage(data.settings.messageStyle, input, breakdown),
    [data.settings.messageStyle, input, breakdown],
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(message);
    if (ok) {
      setCopied(true);
      onToast("Đã copy!");
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      onToast("Không copy được, hãy chọn và copy thủ công.");
    }
  };

  const handleFinalize = () => {
    if (!room || newElec === null) {
      onToast("Nhập số điện mới trước khi chốt sổ.");
      return;
    }
    const item: BillHistoryItem = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `bill-${Date.now()}`,
      roomId: room.id,
      roomName: room.name,
      date: new Date().toISOString(),
      oldElec,
      newElec,
      people,
      totalAmount: breakdown.grandTotal,
      generatedText: message,
    };
    onFinalize(room.id, newElec, item);
    setOldElec(newElec);
    setNewElec(null);
    onToast("Đã chốt sổ & lưu chỉ số điện!");
  };

  if (data.rooms.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
        <p className="font-semibold text-slate-800">Chưa có phòng nào</p>
        <p className="mt-1 text-sm text-slate-500">
          Vào tab Phòng & Cài đặt để thêm phòng trọ.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="-mx-1 overflow-x-auto scrollbar-none">
        <div className="flex gap-2 px-1 pb-1">
          {data.rooms.map((r) => {
            const active = r.id === room?.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRoom(r.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200"
                }`}
              >
                {r.name}
              </button>
            );
          })}
        </div>
      </div>

      {room?.note ? (
        <p className="text-xs text-slate-500">Ghi chú: {room.note}</p>
      ) : null}

      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <Zap className="h-4 w-4 text-amber-500" />
            Chỉ số điện
          </h2>
          {newElec !== null ? (
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                invalidElec
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              Tiêu thụ: {breakdown.usedKwh} kWh
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
              Tiêu thụ: — kWh
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="Số điện mới"
            value={newElec}
            onChange={setNewElec}
            suffix="kWh"
            error={invalidElec}
            placeholder="Nhập số"
          />
          <NumberField
            label="Số điện cũ"
            value={oldElec}
            onChange={(v) => setOldElec(v ?? 0)}
            suffix="kWh"
          />
        </div>
        {invalidElec ? (
          <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-red-600">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Số điện mới nhỏ hơn số điện cũ. Kiểm tra lại chỉ số.
          </p>
        ) : null}

        <div className="mt-4">
          <Stepper label="Số người ở" value={people} onChange={setPeople} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Đơn giá & điều chỉnh
        </h2>
        <div className="space-y-3">
          <NumberField
            label="Tiền phòng"
            value={baseRent}
            onChange={(v) => setBaseRent(v ?? 0)}
            suffix="đ"
          />
          <div className="grid grid-cols-1 gap-3">
            <NumberField
              label="Đơn giá điện"
              value={elecRate}
              onChange={(v) => setElecRate(v ?? 0)}
              suffix="đ/kWh"
            />
            <NumberField
              label="Đơn giá nước"
              value={waterRate}
              onChange={(v) => setWaterRate(v ?? 0)}
              suffix="đ/người"
            />
            <NumberField
              label="Đơn giá wifi"
              value={wifiRate}
              onChange={(v) => setWifiRate(v ?? 0)}
              suffix="đ/người"
            />
          </div>
          <NumberField
            label="Phụ thu / Giảm trừ"
            value={adjustment}
            onChange={setAdjustment}
            allowNegative
            suffix="đ"
            hint="Số dương = phụ thu, số âm = giảm trừ"
          />
          <TextField
            label="Lý do (tuỳ chọn)"
            value={adjustmentReason}
            onChange={setAdjustmentReason}
            placeholder="Tiền rác, trừ tiền sửa vòi nước..."
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">Tổng cộng</p>
            <p className="text-3xl font-bold tracking-tight text-emerald-700 tabular-nums">
              {formatVnd(breakdown.grandTotal)}
            </p>
          </div>
        </div>
        <ul className="mt-3 space-y-1 text-sm text-slate-600">
          <li className="flex justify-between">
            <span>Tiền phòng</span>
            <span className="tabular-nums">{formatVnd(baseRent)}</span>
          </li>
          <li className="flex justify-between">
            <span>Tiền điện ({breakdown.usedKwh} kWh)</span>
            <span className="tabular-nums">{formatVnd(breakdown.elecTotal)}</span>
          </li>
          <li className="flex justify-between">
            <span>Tiền nước</span>
            <span className="tabular-nums">{formatVnd(breakdown.waterTotal)}</span>
          </li>
          <li className="flex justify-between">
            <span>Tiền wifi</span>
            <span className="tabular-nums">{formatVnd(breakdown.wifiTotal)}</span>
          </li>
          {adj !== 0 ? (
            <li className="flex justify-between">
              <span>{adj > 0 ? "Phụ thu" : "Giảm trừ"}</span>
              <span className="tabular-nums">{formatVnd(adj)}</span>
            </li>
          ) : null}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onStyleChange("detailed")}
            className={`rounded-lg px-2 py-2 text-xs font-semibold ${
              data.settings.messageStyle === "detailed"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Mẫu chi tiết
          </button>
          <button
            type="button"
            onClick={() => onStyleChange("compact")}
            className={`rounded-lg px-2 py-2 text-xs font-semibold ${
              data.settings.messageStyle === "compact"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Mẫu ngắn gọn
          </button>
        </div>
        <p className="mt-2 text-[11px] text-slate-400">
          {data.settings.messageStyle === "detailed"
            ? "Dễ nhìn trên Zalo"
            : "Kiểu tin nhắn truyền thống"}
        </p>
        <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3 font-sans text-sm leading-relaxed text-slate-700">
          {message}
        </pre>
      </section>

      <div className="space-y-2 pb-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-base font-semibold text-white shadow-sm active:scale-[0.99]"
        >
          <Copy className="h-5 w-5" />
          {copied ? "Đã copy!" : "Copy tin nhắn"}
        </button>
        <button
          type="button"
          onClick={handleFinalize}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-3.5 text-base font-semibold text-slate-700 active:scale-[0.99]"
        >
          <Save className="h-5 w-5" />
          Chốt sổ & Lưu chỉ số điện
        </button>
      </div>
    </div>
  );
}
