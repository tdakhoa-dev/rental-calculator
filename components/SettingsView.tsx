"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  Copy,
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { copyToClipboard, downloadJson } from "@/lib/clipboard";
import { DEFAULT_APP_DATA } from "@/lib/defaults";
import { formatDateTime, formatVnd } from "@/lib/format";
import type { AppData, Room } from "@/lib/types";
import { NumberField, Stepper, TextField } from "./fields";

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
  const [showForm, setShowForm] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(true);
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
      note: "",
    });
    setShowForm(true);
  };

  const openEdit = (room: Room) => {
    setEditing({ ...room });
    setShowForm(true);
  };

  const handleExport = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(`tinh-tien-nha-tro-${stamp}.json`, data);
    onToast("Đã xuất file JSON.");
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
      onToast("Đã nhập dữ liệu thành công.");
    } catch {
      onToast("File JSON không hợp lệ.");
    }
  };

  const recent = data.history.slice(0, 10);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Đơn giá chung
        </h2>
        <div className="space-y-3">
          <NumberField
            label="Giá điện"
            value={data.settings.electricityRate}
            onChange={(v) =>
              onSettingsChange({ electricityRate: v ?? 0 })
            }
            suffix="đ/kWh"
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
            onChange={(v) =>
              onSettingsChange({ wifiRatePerPerson: v ?? 0 })
            }
            suffix="đ/người"
          />
          <TextField
            label="Cụm từ cuối tin nhắn"
            value={data.settings.closingPhrase}
            onChange={(v) => onSettingsChange({ closingPhrase: v })}
            placeholder="nha con"
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">Tự lưu ngay khi bạn sửa.</p>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">
            Quản lý danh sách phòng
          </h2>
          <span className="text-xs text-slate-400">{data.rooms.length} phòng</span>
        </div>
        <div className="space-y-3">
          {data.rooms.map((room) => (
            <article
              key={room.id}
              className="rounded-2xl border border-slate-100 bg-slate-50 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-800">{room.name}</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {formatVnd(room.baseRent)} · {room.defaultPeople} người
                  </p>
                  <p className="text-xs text-slate-500">
                    Chỉ số điện: {room.lastElectricity.toLocaleString("vi-VN")}
                  </p>
                  {room.note ? (
                    <p className="text-xs text-slate-400">{room.note}</p>
                  ) : null}
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(room)}
                    className="rounded-xl p-2 text-slate-500 hover:bg-white"
                    aria-label={`Sửa ${room.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(room.id)}
                    className="rounded-xl p-2 text-red-500 hover:bg-white"
                    aria-label={`Xóa ${room.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        <button
          type="button"
          onClick={openNew}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-600"
        >
          <Plus className="h-4 w-4" />
          Thêm phòng mới
        </button>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <button
          type="button"
          onClick={() => setHistoryOpen((v) => !v)}
          className="flex w-full items-center justify-between"
        >
          <h2 className="text-sm font-semibold text-slate-700">
            Lịch sử chốt sổ gần đây
          </h2>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition ${historyOpen ? "rotate-180" : ""}`}
          />
        </button>
        {historyOpen ? (
          <div className="mt-3 space-y-2">
            {recent.length === 0 ? (
              <p className="text-sm text-slate-400">Chưa có lần chốt sổ nào.</p>
            ) : (
              recent.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {item.roomName} · {formatVnd(item.totalAmount)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDateTime(item.date)} · {item.oldElec} → {item.newElec}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await copyToClipboard(item.generatedText);
                      onToast(ok ? "Đã copy lại tin nhắn." : "Copy thất bại.");
                    }}
                    className="shrink-0 rounded-xl bg-white p-2 text-emerald-600 ring-1 ring-slate-200"
                    aria-label="Copy lại"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Sao lưu dữ liệu
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700"
          >
            <Download className="h-4 w-4" />
            Xuất JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700"
          >
            <Upload className="h-4 w-4" />
            Nhập JSON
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
        <p className="mt-2 text-xs text-slate-400">
          Dùng để chuyển dữ liệu sang điện thoại / máy tính khác.
        </p>
      </section>

      {showForm && editing ? (
        <RoomForm
          room={editing}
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
            <p className="font-semibold text-slate-800">Xóa phòng này?</p>
            <p className="mt-1 text-sm text-slate-500">
              Không thể hoàn tác. Lịch sử chốt sổ vẫn được giữ lại.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                className="rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600"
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
                className="rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white"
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
  onChange,
  onCancel,
  onSave,
}: {
  room: Room;
  onChange: (room: Room) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl">
        <h3 className="text-lg font-bold text-slate-800">
          {room.name ? "Sửa phòng" : "Thêm phòng mới"}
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
            label="Chỉ số điện gần nhất"
            value={room.lastElectricity}
            onChange={(v) => onChange({ ...room, lastElectricity: v ?? 0 })}
            suffix="kWh"
          />
          <TextField
            label="Ghi chú"
            value={room.note ?? ""}
            onChange={(note) => onChange({ ...room, note })}
            placeholder="Tuỳ chọn"
          />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-slate-200 py-3 text-sm font-semibold text-slate-600"
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={onSave}
            className="rounded-2xl bg-emerald-600 py-3 text-sm font-semibold text-white"
          >
            Lưu phòng
          </button>
        </div>
      </div>
    </div>
  );
}
