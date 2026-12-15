"use client";

import { useRef, useState } from "react";
import { ChevronDown, Download, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { DEFAULT_MESSAGE_TEMPLATE } from "@/lib/bill";
import { copyToClipboard, downloadJson } from "@/lib/clipboard";
import { DEFAULT_APP_DATA } from "@/lib/defaults";
import { formatDateTime, formatVnd } from "@/lib/format";
import type { AppData, Room } from "@/lib/types";
import { NumberField, Stepper, TextAreaField, TextField } from "./fields";

type Props = {
  data: AppData;
  onSettingsChange: (patch: Partial<AppData["settings"]>) => void;
  onUpsertRoom: (room: Room) => void;
  onDeleteRoom: (id: string) => void;
  onImport: (data: AppData) => void;
  onToast: (message: string) => void;
};

export function SettingsView({
  data,
  onSettingsChange,
  onUpsertRoom,
  onDeleteRoom,
  onImport,
  onToast,
}: Props) {
  const [editing, setEditing] = useState<Room | null>(null);
  const [isNewRoom, setIsNewRoom] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(true);
  const [query, setQuery] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const openNew = () => {
    setEditing({
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `room-${Date.now()}`,
      name: `Phòng ${data.rooms.length + 1}`,
      baseRent: 3_500_000,
      defaultPeople: 2,
      lastElectricity: 0,
    });
    setIsNewRoom(true);
    setShowForm(true);
  };

  const openEdit = (room: Room) => {
    setEditing({ ...room });
    setIsNewRoom(false);
    setShowForm(true);
  };

  const handleExport = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(`tinh-tien-nha-tro-${stamp}.json`, data);
    onToast("Đã tải file sao lưu dữ liệu.");
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object") throw new Error("invalid");
      if (!parsed.settings || !Array.isArray(parsed.rooms)) {
        throw new Error("invalid");
      }
      onImport({
        ...DEFAULT_APP_DATA,
        ...parsed,
        history: Array.isArray(parsed.history) ? parsed.history : [],
      });
      onToast("Đã khôi phục dữ liệu từ file.");
    } catch {
      onToast("File không hợp lệ. Chọn đúng file sao lưu đã tải về.");
    }
  };

  const q = query.trim().toLowerCase();
  const recent = data.history.filter((item) => {
    if (!q) return true;
    return (
      item.roomName.toLowerCase().includes(q) ||
      item.billingMonth.includes(q) ||
      formatVnd(item.totalAmount).includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            Cài đặt đơn giá chung
          </h2>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">
            Đã lưu tự động
          </span>
        </div>
        <div className="space-y-3">
          <NumberField
            label="Giá điện"
            value={data.settings.electricityRate}
            onChange={(v) => onSettingsChange({ electricityRate: v ?? 0 })}
            suffix="đ/ký"
          />
          <NumberField
            label="Giá nước"
            value={data.settings.waterRatePerPerson}
            onChange={(v) =>
              onSettingsChange({ waterRatePerPerson: v ?? 0 })
            }
            suffix="đ/người"
          />
          <NumberField
            label="Giá wifi"
            value={data.settings.wifiRatePerPerson}
            onChange={(v) => onSettingsChange({ wifiRatePerPerson: v ?? 0 })}
            suffix="đ/người"
          />
        </div>
      </section>

      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Mẫu tin nhắn
        </h2>
        <TextAreaField
          label="Nội dung tin nhắn khi sao chép"
          value={data.settings.messageTemplate}
          onChange={(messageTemplate) => onSettingsChange({ messageTemplate })}
          rows={11}
        />
        <p className="mt-2 text-base font-medium text-slate-700">
          Các chỗ thay số: {"{tenPhong}"} {"{thang}"} {"{dienCu}"} {"{dienMoi}"}{" "}
          {"{tieuThu}"} {"{giaDien}"} {"{tienPhong}"} {"{tienDien}"} {"{soNguoi}"}{" "}
          {"{tienNuoc}"} {"{tienWifi}"} {"{phuThu}"} {"{tongCong}"}{" "}
          {"{tongCongNgan}"}
        </p>
        <p className="mt-1 text-base font-medium text-slate-700">
          {"{thang}"} tự lấy tháng/năm trên điện thoại.
        </p>
        <button
          type="button"
          onClick={() =>
            onSettingsChange({ messageTemplate: DEFAULT_MESSAGE_TEMPLATE })
          }
          className="mt-3 min-h-[52px] w-full rounded-xl border-2 border-slate-300 bg-white text-base font-bold text-slate-900"
        >
          Khôi phục mẫu mặc định
        </button>
      </section>

      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Danh sách phòng trọ
          </h2>
          <span className="text-base font-medium text-slate-700">
            {data.rooms.length} phòng
          </span>
        </div>
        <div className="space-y-3">
          {data.rooms.map((room) => (
            <article
              key={room.id}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3"
            >
              <p className="text-lg font-bold text-slate-900">{room.name}</p>
              <p className="mt-0.5 text-base font-medium text-slate-900">
                Tiền phòng: {formatVnd(room.baseRent)}
              </p>
              <p className="text-base font-medium text-slate-900">
                Số người mặc định: {room.defaultPeople}
              </p>
              <p className="text-base font-medium text-slate-900">
                Số điện cũ gần nhất:{" "}
                {room.lastElectricity.toLocaleString("vi-VN")}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => openEdit(room)}
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white text-base font-bold text-slate-900"
                >
                  <Pencil className="h-4 w-4" />
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmId(room.id)}
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-red-300 bg-white text-base font-bold text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                  Xóa
                </button>
              </div>
            </article>
          ))}
        </div>
        <button
          type="button"
          onClick={openNew}
          className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-400 text-lg font-bold text-slate-900"
        >
          <Plus className="h-5 w-5" />
          + Thêm phòng mới
        </button>
      </section>

      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <button
          type="button"
          onClick={() => setHistoryOpen((v) => !v)}
          className="flex min-h-[52px] w-full items-center justify-between"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Lịch sử chốt sổ
          </h2>
          <ChevronDown
            className={`h-5 w-5 text-slate-700 ${historyOpen ? "rotate-180" : ""}`}
          />
        </button>
        {historyOpen ? (
          <div className="mt-3 space-y-3">
            <TextField
              label="Tìm phòng hoặc tháng"
              value={query}
              onChange={setQuery}
              placeholder="Ví dụ: Phòng 2, 2026-12"
            />
            {recent.length === 0 ? (
              <p className="text-base font-medium text-slate-700">
                Chưa có lần chốt sổ nào.
              </p>
            ) : (
              recent.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border-2 border-slate-200 bg-slate-50 p-3"
                >
                  <p className="text-lg font-bold text-slate-900">
                    {item.roomName} · {formatVnd(item.totalAmount)}
                  </p>
                  <p className="text-base font-medium text-slate-700">
                    {formatDateTime(item.date)} · {item.oldElec} → {item.newElec}
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await copyToClipboard(item.generatedText);
                      onToast(
                        ok
                          ? "Đã sao chép lại tin nhắn."
                          : "Không sao chép được.",
                      );
                    }}
                    className="mt-2 flex min-h-[52px] w-full items-center justify-center rounded-xl border-2 border-emerald-500 bg-white text-base font-bold text-emerald-800"
                  >
                    Sao chép lại
                  </button>
                </div>
              ))
            )}
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border-2 border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Sao lưu dữ liệu
        </h2>
        <div className="grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white text-base font-bold text-slate-900"
          >
            <Download className="h-5 w-5" />
            Tải file sao lưu dữ liệu
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white text-base font-bold text-slate-900"
          >
            <Upload className="h-5 w-5" />
            Khôi phục từ file
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImportFile(file);
            e.target.value = "";
          }}
        />
      </section>

      {showForm && editing ? (
        <RoomForm
          room={editing}
          isNew={isNewRoom}
          onChange={setEditing}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSave={() => {
            onUpsertRoom({
              ...editing,
              name: editing.name.trim() || "Phòng",
            });
            setShowForm(false);
            setEditing(null);
            onToast("Đã lưu phòng.");
          }}
        />
      ) : null}

      {confirmId ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <p className="text-lg font-bold text-slate-900">Xóa phòng này?</p>
            <p className="mt-1 text-base text-slate-700">
              Không thể hoàn tác. Lịch sử chốt sổ vẫn được giữ lại.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                className="min-h-[52px] rounded-xl border-2 border-slate-300 text-base font-bold text-slate-900"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteRoom(confirmId);
                  setConfirmId(null);
                  onToast("Đã xóa phòng.");
                }}
                className="min-h-[52px] rounded-xl bg-red-600 text-base font-bold text-white"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RoomForm({
  room,
  isNew,
  onChange,
  onCancel,
  onSave,
}: {
  room: Room;
  isNew: boolean;
  onChange: (room: Room) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl">
        <h3 className="text-xl font-extrabold text-slate-900">
          {isNew ? "Thêm phòng mới" : "Sửa phòng"}
        </h3>
        <div className="mt-4 space-y-3">
          <TextField
            label="Tên phòng"
            value={room.name}
            onChange={(name) => onChange({ ...room, name })}
            placeholder="Phòng 1"
          />
          <NumberField
            label="Tiền phòng"
            value={room.baseRent}
            onChange={(v) => onChange({ ...room, baseRent: v ?? 0 })}
            suffix="đ"
          />
          <Stepper
            label="Số người mặc định"
            value={room.defaultPeople}
            onChange={(defaultPeople) => onChange({ ...room, defaultPeople })}
          />
          <NumberField
            label="Số điện cũ gần nhất"
            value={room.lastElectricity}
            onChange={(v) => onChange({ ...room, lastElectricity: v ?? 0 })}
            suffix="ký"
          />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[52px] rounded-xl border-2 border-slate-300 text-base font-bold text-slate-900"
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={onSave}
            className="min-h-[52px] rounded-xl bg-emerald-600 text-base font-bold text-white"
          >
            Lưu phòng
          </button>
        </div>
      </div>
    </div>
  );
}
