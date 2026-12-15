/** Full Vietnamese display: 4.796.000đ */
export function formatVnd(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded).toLocaleString("vi-VN");
  return `${rounded < 0 ? "-" : ""}${abs}đ`;
}

/**
 * Compact billing text:
 * 3.900.000 -> 3tr9
 * 3.000.000 -> 3tr
 * 3.950.000 -> 3tr950
 * 4.796.000 -> 4tr796
 * 636.000   -> 636k
 * 4.000     -> 4k
 */
export function formatVndShort(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);

  if (abs === 0) return "0";

  if (abs < 1_000_000) {
    if (abs % 1000 === 0) return `${sign}${abs / 1000}k`;
    const k = abs / 1000;
    return `${sign}${trimDecimal(k)}k`;
  }

  const millions = Math.floor(abs / 1_000_000);
  const rest = abs % 1_000_000;

  if (rest === 0) return `${sign}${millions}tr`;
  if (rest % 100_000 === 0) return `${sign}${millions}tr${rest / 100_000}`;
  return `${sign}${Math.round(abs / 1000)}k`;
}

export function currentMonthKey(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${yyyy}-${mm}`;
}

function trimDecimal(n: number): string {
  return n.toFixed(2).replace(/\.?0+$/, "");
}

export function formatGrouped(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "";
  const sign = value < 0 ? "-" : "";
  return sign + Math.abs(Math.round(value)).toLocaleString("vi-VN");
}

export function parseGrouped(raw: string, allowNegative = false): number | null {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "-") return null;
  const neg = allowNegative && trimmed.startsWith("-");
  const digits = trimmed.replace(/[^\d]/g, "");
  if (digits === "") return null;
  const n = parseInt(digits, 10);
  return neg ? -n : n;
}

export function formatMonthYear(date = new Date()): string {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${mm}/${yyyy}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
