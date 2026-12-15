"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { calculateBill, generateMessage } from "@/lib/bill";
import { copyToClipboard } from "@/lib/clipboard";
import {
  currentMonthKey,
  formatMonthYear,
  formatVnd,
  formatVndShort,
} from "@/lib/format";
import type { AppData, BillHistoryItem, Room } from "@/lib/types";
import { NumberField, Stepper, TextField } from "./fields";

type Props = {
  data: AppData;
  onSelectRoom: (id: string) => void;
  onFinalize: (roomId: string, newElec: number, item: BillHistoryItem) => void;
  onResetMonth: () => void;
  onToast: (message: string) => void;
};

export function CalculatorView({
  data,
  onSelectRoom,
  onFinalize,
  onResetMonth,
  onToast,
}: Props) {
  const room = data.rooms.find((r) => r.id === data.selectedRoomId) ?? null;
  const month = currentMonthKey();
  const newElecRef = useRef<HTMLInputElement>(null);

  const [newElec, setNewElec] = useState<number | null>(null);
  const [oldElec, setOldElec] = useState(0);
  const [people, setPeople] = useState(1);
  const [baseRent, setBaseRent] = useState(0);
  const [elecRate, setElecRate] = useState(data.settings.electricityRate);
  const [waterRate, setWaterRate] = useState(data.settings.waterRatePerPerson);
  const [wifiRate, setWifiRate] = useState(data.settings.wifiRatePerPerson);
  const [adjustment, setAdjustment] = useState<number | null>(0);
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [ratesOpen, setRatesOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [justFinalized, setJustFinalized] = useState(false);

  useEffect(() => {
    if (!room) return;
    const billed = room.lastBilledMonth === month;
    const hist = data.history.find(
      (h) => h.roomId === room.id && h.billingMonth === month,
    );
    setOldElec(billed && hist ? hist.oldElec : room.lastElectricity);
    setNewElec(billed && hist ? hist.newElec : null);
    setPeople(room.defaultPeople);
    setBaseRent(room.baseRent);
    setElecRate(data.settings.electricityRate);
    setWaterRate(data.settings.waterRatePerPerson);
    setWifiRate(data.settings.wifiRatePerPerson);
    setAdjustment(0);
    setAdjustmentReason("");
    setJustFinalized(false);
    const t = window.setTimeout(() => newElecRef.current?.focus(), 80);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id]);

  const adj = adjustment ?? 0;
  const currentNew = newElec ?? oldElec;
  const invalidElec = newElec !== null && newElec < oldElec;
  const usedKwh = newElec === null ? 0 : newElec - oldElec;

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
    ],
  );

  const breakdown = useMemo(() => calculateBill(input), [input]);
  const message = useMemo(
    () => generateMessage(data.settings.messageTemplate, input, breakdown),
    [data.settings.messageTemplate, input, breakdown],
  );

  const billedRooms = data.rooms.filter((r) => r.lastBilledMonth === month);
  const completedCount = billedRooms.length;
  const totalRooms = data.rooms.length;
  const allDone = totalRooms > 0 && completedCount === totalRooms;
  const progressPct = totalRooms ? (completedCount / totalRooms) * 100 : 0;

  const estimatedHouseTotal = data.rooms.reduce((sum, r) => {
    if (r.lastBilledMonth === month && typeof r.lastBilledAmount === "number") {
      return sum + r.lastBilledAmount;
    }
    return (
      sum +
      r.baseRent +
      r.defaultPeople *
        (data.settings.waterRatePerPerson + data.settings.wifiRatePerPerson)
    );
  }, 0);

  const nextUnbilled = nextUnbilledRoom(data.rooms, room?.id ?? null, month);

  const makeHistoryItem = (): BillHistoryItem | null => {
    if (!room || newElec === null) return null;
    return {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `bill-${Date.now()}`,
      roomId: room.id,
      roomName: room.name,
      billingMonth: month,
      date: new Date().toISOString(),
      oldElec,
      newElec,
      people,
      totalAmount: breakdown.grandTotal,
      generatedText: message,
    };
  };

  const handleCopyDraft = async () => {
    const ok = await copyToClipboard(message);
    onToast(
      ok
        ? "Đã sao chép nháp. Chưa chốt số điện."
        : "Không sao chép được. Hãy chọn chữ và sao chép tay.",
    );
  };

  const handleCopyAndFinalize = async () => {
    if (!room || newElec === null) {
      onToast("Nhập số điện mới trước khi chốt sổ.");
      newElecRef.current?.focus();
      return;
    }
    const item = makeHistoryItem();
    if (!item) return;
    const ok = await copyToClipboard(message);
    onFinalize(room.id, newElec, item);
    setOldElec(newElec);
    setJustFinalized(true);
    onToast(
      ok
        ? `Đã sao chép & chốt sổ ${room.name}!`
        : "Đã chốt sổ. Sao chép tay nếu cần.",
    );
  };

  const goNextRoom = (next: Room) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    onSelectRoom(next.id);
  };

  if (data.rooms.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-slate-200 bg-white p-6 text-center">
        <p className="text-lg font-bold text-slate-900">Chưa có phòng nào</p>
        <p className="mt-1 text-base text-slate-700">
          Vào tab Quản lý phòng & Giá để thêm phòng trọ.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <p className="text-base font-medium text-slate-900">
          Kỳ thu tiền: Tháng {formatMonthYear()}
        </p>
        <p className="text-base font-medium text-slate-700">
          Tự theo ngày trên điện thoại
        </p>
        <p className="mt-1 text-lg font-bold text-slate-900">
          Đã chốt: {completedCount}/{totalRooms} phòng
        </p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <button
          type="button"
          onClick={() => setSummaryOpen((v) => !v)}
          className="mt-3 flex min-h-[52px] w-full items-center justify-between rounded-xl border-2 border-slate-300 px-3 text-base font-medium text-slate-900"
        >
          Xem bảng tổng kết tháng
          <ChevronDown
            className={`h-5 w-5 ${summaryOpen ? "rotate-180" : ""}`}
          />
        </button>
        {summaryOpen ? (
          <div className="mt-3 space-y-2">
            {data.rooms.map((r) => {
              const done = r.lastBilledMonth === month;
              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 text-base font-medium text-slate-900"
                >
                  <span>{r.name}</span>
                  <span>
                    {done
                      ? `Đã chốt: ${formatVnd(r.lastBilledAmount ?? 0)} ✅`
                      : "Chưa tính"}
                  </span>
                </div>
              );
            })}
            <p className="pt-2 text-lg font-extrabold text-emerald-700">
              Tổng tiền dự kiến cả nhà: {formatVnd(estimatedHouseTotal)}
            </p>
            <button
              type="button"
              onClick={onResetMonth}
              className="min-h-[52px] w-full rounded-xl border-2 border-slate-300 bg-white text-base font-semibold text-slate-900"
            >
              Làm mới trạng thái tháng này
            </button>
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold text-slate-900">
          Bước 1: Chọn phòng
        </h2>
        <div
          className={`grid gap-3 ${
            data.rooms.length > 6 ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          {data.rooms.map((r) => {
            const active = r.id === room?.id;
            const billed = r.lastBilledMonth === month;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRoom(r.id)}
                className={`min-h-[52px] rounded-xl px-2 text-lg font-bold ${
                  active
                    ? "bg-emerald-700 text-white ring-4 ring-emerald-200"
                    : billed
                      ? "border-2 border-emerald-500 bg-emerald-50 text-emerald-900"
                      : "border-2 border-slate-300 bg-white text-slate-900"
                }`}
              >
                {billed && !active ? `✅ ${r.name}` : r.name}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Bước 2: Nhập chỉ số tháng này
        </h2>
        <div className="space-y-3">
          <NumberField
            label="Số điện mới (đồng hồ hiện tại)"
            value={newElec}
            onChange={setNewElec}
            suffix="ký"
            error={invalidElec}
            placeholder="Nhập số"
            large
            inputRef={newElecRef}
          />
          <NumberField
            label="Số điện cũ (tháng trước)"
            value={oldElec}
            onChange={(v) => setOldElec(v ?? 0)}
            suffix="ký"
          />
          {newElec !== null ? (
            <p
              className={`rounded-xl px-3 py-2 text-base font-bold ${
                invalidElec
                  ? "bg-red-100 text-red-800"
                  : "bg-emerald-50 text-emerald-800"
              }`}
            >
              Điện tiêu thụ: {usedKwh} ký
            </p>
          ) : (
            <p className="rounded-xl bg-slate-100 px-3 py-2 text-base font-medium text-slate-900">
              Điện tiêu thụ: — ký
            </p>
          )}
          {invalidElec ? (
            <div className="rounded-xl border-2 border-red-500 bg-red-50 p-3 text-base font-bold text-red-800">
              ⚠️ Số điện mới đang nhỏ hơn số cũ ({oldElec}). Vui lòng kiểm tra
              lại!
            </div>
          ) : null}
          <Stepper label="Số người ở" value={people} onChange={setPeople} />
        </div>

        <button
          type="button"
          onClick={() => setRatesOpen((v) => !v)}
          className="mt-4 flex min-h-[52px] w-full items-center justify-between rounded-xl border-2 border-slate-300 px-3 text-left"
        >
          <span>
            <span className="block text-base font-bold text-slate-900">
              Giá phòng / điện / nước / wifi /  phụ thu
            </span>
            <span className="text-base font-medium text-slate-700">
              Phòng {formatVndShort(baseRent)} • Điện {formatVndShort(elecRate)}{" "}
              • Nước {formatVndShort(waterRate)} • Wifi {formatVndShort(wifiRate)}
            </span>
          </span>
          <ChevronDown className={`h-5 w-5 shrink-0 ${ratesOpen ? "rotate-180" : ""}`} />
        </button>
        {ratesOpen ? (
          <div className="mt-3 space-y-3">
            <NumberField
              label="Tiền phòng"
              value={baseRent}
              onChange={(v) => setBaseRent(v ?? 0)}
              suffix="đ"
            />
            <NumberField
              label="Giá điện"
              value={elecRate}
              onChange={(v) => setElecRate(v ?? 0)}
              suffix="đ/ký"
            />
            <NumberField
              label="Giá nước"
              value={waterRate}
              onChange={(v) => setWaterRate(v ?? 0)}
              suffix="đ/người"
            />
            <NumberField
              label="Giá wifi"
              value={wifiRate}
              onChange={(v) => setWifiRate(v ?? 0)}
              suffix="đ/người"
            />
            <NumberField
              label="Phụ thu / Giảm trừ"
              value={adjustment}
              onChange={setAdjustment}
              allowNegative
              suffix="đ"
              hint="Số dương = phụ thu, số âm = giảm trừ"
            />
            <TextField
              label="Lý do phụ thu"
              value={adjustmentReason}
              onChange={setAdjustmentReason}
              placeholder="Tiền rác, trừ tiền sửa vòi nước..."
            />
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Bước 3: Sao chép & chuyển phòng
        </h2>
        <ul className="space-y-2 text-lg font-medium text-slate-900">
          <li className="flex justify-between">
            <span>Tiền phòng</span>
            <span className="font-bold tabular-nums">{formatVnd(baseRent)}</span>
          </li>
          <li className="flex justify-between">
            <span>Tiền điện</span>
            <span className="font-bold tabular-nums">
              {formatVnd(breakdown.elecTotal)}
            </span>
          </li>
          <li className="flex justify-between">
            <span>Tiền nước</span>
            <span className="font-bold tabular-nums">
              {formatVnd(breakdown.waterTotal)}
            </span>
          </li>
          <li className="flex justify-between">
            <span>Tiền wifi</span>
            <span className="font-bold tabular-nums">
              {formatVnd(breakdown.wifiTotal)}
            </span>
          </li>
          {adj !== 0 ? (
            <li className="flex justify-between">
              <span>{adj > 0 ? "Phụ thu" : "Giảm trừ"}</span>
              <span className="font-bold tabular-nums">{formatVnd(adj)}</span>
            </li>
          ) : null}
        </ul>
        <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-3">
          <p className="text-base font-bold text-emerald-900">TỔNG CỘNG</p>
          <p className="text-3xl font-extrabold tabular-nums text-emerald-700">
            {formatVnd(breakdown.grandTotal)}
          </p>
        </div>

        <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl border-2 border-slate-300 bg-slate-50 p-3 font-sans text-base font-medium leading-relaxed text-slate-900">
          {message}
        </pre>
      </section>

      <div className="space-y-3 pb-2">
        <button
          type="button"
          onClick={() => void handleCopyAndFinalize()}
          className="flex h-16 w-full items-center justify-center rounded-xl bg-emerald-600 text-lg font-extrabold text-white shadow-md hover:bg-emerald-700"
        >
          SAO CHÉP & CHỐT SỔ {room?.name.toUpperCase()}
        </button>
        <button
          type="button"
          onClick={() => void handleCopyDraft()}
          className="h-12 w-full rounded-xl border-2 border-slate-300 bg-white text-base font-semibold text-slate-700"
        >
          Chỉ sao chép nháp (chưa chốt số điện)
        </button>

        {justFinalized && room ? (
          <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-4">
            <p className="text-lg font-bold text-emerald-900">
              ✅ Đã sao chép tin nhắn & chốt sổ {room.name}! Mở Zalo bấm
              &apos;Dán&apos; để gửi.
            </p>
            {allDone ? (
              <p className="mt-3 rounded-xl bg-emerald-600 p-3 text-lg font-extrabold text-white">
                🎉 Tuyệt vời! Bạn đã tính xong toàn bộ {totalRooms} phòng trong
                tháng này!
              </p>
            ) : nextUnbilled ? (
              <button
                type="button"
                onClick={() => goNextRoom(nextUnbilled)}
                className="mt-3 h-14 w-full rounded-xl bg-blue-600 text-lg font-bold text-white hover:bg-blue-700"
              >
                TÍNH TIẾP {nextUnbilled.name.toUpperCase()} →
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function nextUnbilledRoom(
  rooms: Room[],
  currentId: string | null,
  month: string,
): Room | null {
  const idx = rooms.findIndex((r) => r.id === currentId);
  const rotated =
    idx >= 0
      ? [...rooms.slice(idx + 1), ...rooms.slice(0, idx)]
      : rooms;
  return rotated.find((r) => r.lastBilledMonth !== month) ?? null;
}
