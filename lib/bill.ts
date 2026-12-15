import { formatMonthYear, formatVnd, formatVndShort } from "./format";
import type { BillBreakdown, BillInput } from "./types";

export const DEFAULT_MESSAGE_TEMPLATE = `🏠 TIỀN NHÀ {tenPhong} (Tháng {thang})
- Số điện: {dienCu} → {dienMoi} ({tieuThu} ký x {giaDien}) = {tienDien}
- Tiền phòng: {tienPhong}
- Tiền điện: {tienDien}
- Tiền nước ({soNguoi} người): {tienNuoc}
- Tiền wifi ({soNguoi} người): {tienWifi}
{phuThu}
👉 Tổng cộng: {tongCong} ({tongCongNgan})!`;

export function calculateBill(input: BillInput): BillBreakdown {
  const usedKwh = input.newElec - input.oldElec;
  const elecTotal = usedKwh * input.electricityRate;
  const waterTotal = input.people * input.waterRatePerPerson;
  const wifiTotal = input.people * input.wifiRatePerPerson;
  const grandTotal =
    input.baseRent + elecTotal + waterTotal + wifiTotal + input.adjustment;
  return { usedKwh, elecTotal, waterTotal, wifiTotal, grandTotal };
}

export function generateMessage(
  template: string,
  input: BillInput,
  breakdown: BillBreakdown,
): string {
  const phuThu =
    input.adjustment !== 0
      ? `- ${input.adjustment > 0 ? "Phụ thu" : "Giảm trừ"}${
          input.adjustmentReason.trim()
            ? ` (${input.adjustmentReason.trim()})`
            : ""
        }: ${formatVndShort(input.adjustment)}`
      : "";

  const vars: Record<string, string> = {
    tenPhong: input.roomName.toUpperCase(),
    thang: formatMonthYear(),
    dienCu: String(input.oldElec),
    dienMoi: String(input.newElec),
    tieuThu: String(breakdown.usedKwh),
    giaDien: formatVndShort(input.electricityRate),
    tienPhong: formatVndShort(input.baseRent),
    tienDien: formatVndShort(breakdown.elecTotal),
    soNguoi: String(input.people),
    tienNuoc: formatVndShort(breakdown.waterTotal),
    tienWifi: formatVndShort(breakdown.wifiTotal),
    phuThu,
    tongCong: formatVnd(breakdown.grandTotal),
    tongCongNgan: formatVndShort(breakdown.grandTotal),
  };

  const source = template.trim() ? template : DEFAULT_MESSAGE_TEMPLATE;
  let out = source;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, value);
  }
  return out.replace(/\n{3,}/g, "\n\n").replace(/^\n+|\n+$/g, "");
}
