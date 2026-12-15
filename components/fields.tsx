"use client";

import { useState, type ReactNode, type Ref } from "react";
import { formatGrouped, parseGrouped } from "@/lib/format";

type FieldShellProps = {
  label: string;
  hint?: string;
  suffix?: string;
  children: ReactNode;
  error?: boolean;
};

function FieldShell({ label, hint, suffix, children, error }: FieldShellProps) {
  return (
    <label className="block">
      <span className="text-base font-medium text-slate-900">{label}</span>
      <div
        className={`mt-1.5 flex items-center rounded-xl border-2 bg-white transition ${
          error
            ? "border-red-500 focus-within:border-red-600"
            : "border-slate-300 focus-within:border-emerald-600"
        }`}
      >
        {children}
        {suffix ? (
          <span className="pr-3 text-base font-medium text-slate-700 whitespace-nowrap">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint ? (
        <p className={`mt-1 text-base ${error ? "text-red-700" : "text-slate-700"}`}>
          {hint}
        </p>
      ) : null}
    </label>
  );
}

type NumberFieldProps = {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  suffix?: string;
  hint?: string;
  error?: boolean;
  allowNegative?: boolean;
  placeholder?: string;
  large?: boolean;
  inputRef?: Ref<HTMLInputElement>;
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
  large,
  inputRef,
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <FieldShell label={label} suffix={suffix} hint={hint} error={error}>
      <input
        ref={inputRef}
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        className={`w-full bg-transparent px-3 outline-none placeholder:font-medium placeholder:text-slate-400 tabular-nums text-slate-900 ${
          large ? "h-14 text-2xl font-bold" : "h-12 text-xl font-bold"
        }`}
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
      <span className="text-base font-medium text-slate-900">{label}</span>
      <div className="mt-1.5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-slate-300 bg-white text-slate-900 active:scale-95"
        >
          <span className="text-2xl font-bold leading-none">−</span>
          <span className="text-xs font-medium">Giảm</span>
        </button>
        <input
          inputMode="numeric"
          className="h-14 w-full rounded-xl border-2 border-slate-300 bg-white text-center text-2xl font-bold tabular-nums text-slate-900 outline-none focus:border-emerald-600"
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
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-slate-300 bg-white text-slate-900 active:scale-95"
        >
          <span className="text-2xl font-bold leading-none">+</span>
          <span className="text-xs font-medium">Tăng</span>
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
      <span className="text-base font-medium text-slate-900">{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-12 w-full rounded-xl border-2 border-slate-300 bg-white px-3 text-lg font-medium text-slate-900 outline-none focus:border-emerald-600"
      />
    </label>
  );
}

type TextAreaFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  rows?: number;
};

export function TextAreaField({
  label,
  value,
  onChange,
  hint,
  rows = 10,
}: TextAreaFieldProps) {
  return (
    <label className="block">
      <span className="text-base font-medium text-slate-900">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full resize-y rounded-xl border-2 border-slate-300 bg-white px-3 py-3 font-sans text-base font-medium leading-relaxed text-slate-900 outline-none focus:border-emerald-600"
      />
      {hint ? (
        <p className="mt-1 text-base font-medium text-slate-700">{hint}</p>
      ) : null}
    </label>
  );
}
