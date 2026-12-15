"use client";

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="pointer-events-none fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
      <div className="rounded-2xl bg-emerald-700 px-4 py-3.5 text-base font-bold text-white shadow-lg">
        {message}
      </div>
    </div>
  );
}
