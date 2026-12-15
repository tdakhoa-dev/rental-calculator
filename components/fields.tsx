"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { formatGrouped, parseGrouped } from "@/lib/format";

type FieldShellProps = {
  label: string;
  hint?: string;
  suffix?: string;
  children: React.ReactNode;
  error?: boolean;
};

function FieldShell({ label, hint, suffix, children, error }: FieldShellProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <div
        className={`mt-1.5 flex items-center rounded-xl border bg-white transition focus-within:ring-2 ${
          error
            ? "border-red-300 focus-within:border-red-500 focus-within:ring-red-500/20"
            : "border-slate-200 focus-within:border-emerald-500 focus-within:ring-emerald-500/20"
        }`}
      >
        {children}
        {suffix ? (
          <span className="pr-3 text-sm font-medium text-slate-400 whitespace-nowrap">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint ? (
        <p className={`mt-1 text-xs ${error ? "text-red-600" : "text-slate-500"}`}>
          {hint}
        </p>
      ) : null}
    </label>
  );
}

const inputClass =
  "w-full bg-transparent px-3 py-3 text-[17px] font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-slate-300";

type NumberFieldProps = {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  suffix?: string;
  hint?: string;
  error?: boolean;
  allowNegative?: boolean;
  placeholder?: string;
};

export function NumberField({
  label,
  value,
  onChange,
  suffix,
  hint,
  error,
  allowNegative,
  placeholder = "0",
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <FieldShell label={label} suffix={suffix} hint={hint} error={error}>
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        className={inputClass}
        value={
          draft !== null ? draft : value === null ? "" : formatGrouped(value)
        }
        onChange={(e) => {
          const raw = e.target.value;
          if (allowNegative && (raw === "-" || raw === "−")) {
            setDraft("-");
            onChange(null);
            return;
          }
          setDraft(null);
          onChange(parseGrouped(raw, allowNegative));
        }}
        onBlur={() => setDraft(null)}
      />
    </FieldShell>
  );
}

type StepperProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

export function Stepper({ label, value, onChange, min = 0, max = 20 }: StepperProps) {
  return (
    <div>
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <div className="mt-1.5 flex items-center gap-2">
        <button
          type="button"
          aria-label="Giảm"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm active:scale-95"
        >
          <Minus className="h-5 w-5" />
        </button>
        <input
          inputMode="numeric"
          className="h-12 w-full rounded-xl border border-slate-200 bg-white text-center text-lg font-semibold tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          value={value}
          onChange={(e) => {
            const n = parseGrouped(e.target.value);
            if (n === null) {
              onChange(min);
              return;
            }
            onChange(Math.min(max, Math.max(min, n)));
          }}
        />
        <button
          type="button"
          aria-label="Tăng"
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm active:scale-95"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function TextField({ label, value, onChange, placeholder }: TextFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-[16px] outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
      />
    </label>
  );
}
