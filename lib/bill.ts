import { formatMonthYear, formatVnd, formatVndShort } from "./format";
import type { BillBreakdown, BillInput } from "./types";

export function calculateBill(input: BillInput): BillBreakdown {
  const usedKwh = input.newElec - input.oldElec;
  const elecTotal = usedKwh * input.electricityRate;
  const waterTotal = input.people * input.waterRatePerPerson;
  const wifiTotal = input.people * input.wifiRatePerPerson;
  const grandTotal =
    input.baseRent + elecTotal + waterTotal + wifiTotal + input.adjustment;
  return { usedKwh, elecTotal, waterTotal, wifiTotal, grandTotal };
}

export function generateDetailedMessage(
  input: BillInput,
  breakdown: BillBreakdown,
): string {
  const lines = [
    `🏠 TIỀN NHÀ ${input.roomName.toUpperCase()} (Tháng ${formatMonthYear()})`,
    `- Số điện: ${input.oldElec} → ${input.newElec} (${breakdown.usedKwh} kWh x ${formatVndShort(input.electricityRate)}) = ${formatVndShort(breakdown.elecTotal)}`,
    `- Tiền phòng: ${formatVndShort(input.baseRent)}`,
    `- Tiền điện: ${formatVndShort(breakdown.elecTotal)}`,
    `- Tiền nước (${input.people} người x ${formatVndShort(input.waterRatePerPerson)}): ${formatVndShort(breakdown.waterTotal)}`,
    `- Tiền wifi (${input.people} người x ${formatVndShort(input.wifiRatePerPerson)}): ${formatVndShort(breakdown.wifiTotal)}`,
  ];

  if (input.adjustment !== 0) {
    const label = input.adjustment > 0 ? "Phụ thu" : "Giảm trừ";
    const reason = input.adjustmentReason.trim()
      ? ` (${input.adjustmentReason.trim()})`
      : "";
    lines.push(
      `- ${label}${reason}: ${formatVndShort(input.adjustment)}`,
    );
  }

  lines.push(
    `👉 Tổng cộng: ${formatVnd(breakdown.grandTotal)} (${formatVndShort(breakdown.grandTotal)}) ${input.closingPhrase}!`,
  );

  return lines.join("\n");
}

export function generateCompactMessage(
  input: BillInput,
  breakdown: BillBreakdown,
): string {
  const extra =
    input.adjustment !== 0
      ? ` ${input.adjustmentReason.trim() || (input.adjustment > 0 ? "phụ thu" : "giảm trừ")} ${formatVndShort(input.adjustment)}`
      : "";

  return [
    `Số điện cũ ${input.oldElec} số điện mới ${input.newElec}`,
    `Tiền phòng ${formatVndShort(input.baseRent)} tiền điện ${formatVndShort(breakdown.elecTotal)} tiền nước ${formatVndShort(breakdown.waterTotal)} tiền wifi ${formatVndShort(breakdown.wifiTotal)}${extra}`,
    `Tổng cộng ${formatVndShort(breakdown.grandTotal)} ${input.closingPhrase}`,
  ].join("\n");
}

export function generateMessage(
  style: "detailed" | "compact",
  input: BillInput,
  breakdown: BillBreakdown,
): string {
  return style === "compact"
    ? generateCompactMessage(input, breakdown)
    : generateDetailedMessage(input, breakdown);
}
