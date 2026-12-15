Build a complete, ultra-accessible, mobile-first Next.js (App Router) web application for calculating monthly boarding house / room rental bills ("Tính tiền nhà trọ") and generating ready-to-copy Zalo messages.

### 1. Target Audience & Core UX Principles (U40–50 Landlords, Multi-Room Monthly Workflow)
The primary users are middle-aged landlords (40–55 years old) managing multiple rooms on their smartphones. Every month, they calculate bills for 5–15 rooms back-to-back. The UI must optimize for **speed, zero confusion, and continuous room-by-room flow**:
- **Large Typography & High Contrast:**
  - Minimum body/label text size: `text-base` (`16px`) or `text-lg` (`18px`) with `font-medium` and `text-slate-900` (never use faint light-gray text for important labels).
  - Numeric inputs and amounts: `text-xl` (`20px`) to `text-2xl` (`24px`) `font-bold`.
  - Grand total display: `text-3xl` (`30px`) `font-extrabold text-emerald-700`.
- **Big Touch Targets & Clear Affordance:**
  - All buttons and interactive pills must have `min-h-[52px]` with generous spacing (`gap-3`).
  - Input boxes must have thick, obvious borders (`border-2 border-slate-300 focus:border-emerald-600 bg-white rounded-xl`).
  - Never use icon-only buttons; every icon must have a clear Vietnamese text label.
- **100% Natural Vietnamese UI:** Zero English words anywhere on screen (use "Sao chép", "Chốt sổ", "Phòng tiếp theo", "Cài đặt giá", "Lưu dự phòng").

### 2. Tech Stack & Architecture Constraints
- **Framework:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, `lucide-react` for icons.
- **Deployment & Persistence:** 100% client-side state persisted in `localStorage` (zero backend, zero database, free-tier ready for Vercel).
- **Hydration Safety:** Implement a custom `useLocalStorage` hook that safely handles SSR hydration without mismatch errors, seeding 5 sample rooms on first visit.

### 3. Data Models (TypeScript)
```ts
export interface GlobalSettings {
  electricityRate: number; // default: 4000 (VND per kWh)
  waterRatePerPerson: number; // default: 50000 (VND per person)
  wifiRatePerPerson: number; // default: 50000 (VND per person)
  closingPhrase: string; // default: "nha con"
  messageStyle: 'detailed' | 'compact'; // default: 'detailed'
}

export interface Room {
  id: string;
  name: string; // e.g., "Phòng 1", "Phòng 2"
  baseRent: number; // e.g., 3900000
  defaultPeople: number; // e.g., 2
  lastElectricity: number; // previous month's meter reading, e.g., 1362
  lastBilledMonth?: string; // format "YYYY-MM", e.g., "2026-12" to track monthly completion
  lastBilledAmount?: number; // stores the finalized total for the current month overview
}

export interface BillHistoryItem {
  id: string;
  roomId: string;
  roomName: string;
  billingMonth: string; // "YYYY-MM"
  date: string;
  oldElec: number;
  newElec: number;
  people: number;
  totalAmount: number;
  generatedText: string;
}

4. Currency Formatting Rules (Vietnamese Style)
Format all currency inputs live with dot thousand separators (3.900.000) as the user types.

Create formatVndShort(amount: number) for compact Zalo text:

3900000 -> "3tr9" (exact millions like 3000000 -> "3tr").

636000 -> "636k".

4796000 -> "4796k".

5. Page Structure & Continuous Multi-Room Flow (Mobile-First)
Centered mobile container (max-w-md mx-auto min-h-screen bg-slate-100 pb-28) with a large sticky bottom navigation bar (h-20 bg-white border-t-2 border-slate-200) with 2 tabs: "Tính tiền nhà" and "Quản lý phòng & Giá".

View 1: Tính tiền nhà (Continuous Room-by-Room Calculator)
Monthly Progress Header (Thanh tiến độ kỳ thu tiền):

Shows current month badge (e.g., Kỳ thu tiền: Tháng 12/2026) and completion counter: Đã chốt: {completedCount}/{totalRooms} phòng with a clear green progress bar.

Includes a subtle expandable button "Xem bảng tổng kết tháng" showing a clean list of all rooms, their status (Đã chốt: 4.796.000đ ✅ vs Chưa tính), and Tổng tiền dự kiến cả nhà, plus a "Làm mới trạng thái tháng này" reset option if needed.

Bước 1: Chọn phòng (With Completion Status Badges):

Tappable grid (grid-cols-2 or grid-cols-3 with min-h-[52px] text-lg font-bold) of all rooms so the user sees every room at once without horizontal scrolling.

Visual states for each room button:

Currently Selected: Solid dark emerald (bg-emerald-700 text-white ring-4 ring-emerald-200).

Already Billed This Month (room.lastBilledMonth === currentMonth): Soft green tint with a checkmark (bg-emerald-50 border-2 border-emerald-500 text-emerald-900 showing ✅ Phòng 2).

Pending This Month: Crisp white (bg-white border-2 border-slate-300 text-slate-900).

Switching rooms immediately loads that room's lastElectricity, baseRent, defaultPeople, clears newElec (unless re-editing a completed room), and focuses the Số điện mới input.

Bước 2: Nhập chỉ số tháng này:

Số điện mới (đồng hồ hiện tại): Extra-large numeric input (inputMode="numeric", text-2xl font-bold h-14, ref auto-focused when switching rooms).

Số điện cũ (tháng trước): Pre-filled from room.lastElectricity, directly editable (inputMode="numeric").

Live Consumption Badge: Điện tiêu thụ: {usedKwh} ký (kWh). If newElec is entered and newElec < oldElec, show a large red warning box: "⚠️ Số điện mới đang nhỏ hơn số cũ ({oldElec}). Vui lòng kiểm tra lại!".

Số người ở: Large - and + buttons (w-14 h-14 text-2xl font-bold) flanking the resident count, pre-filled from room.defaultPeople.

Collapsible "Sửa giá phòng / điện / nước / phụ thu" Accordion:

Collapsed by default with a summary line (Phòng 3tr9 • Điện 4k • Nước 50k • Wifi 50k) to keep the repetitive screen uncluttered.

Expands to allow inline editing of Tiền phòng, Giá điện, Giá nước, Giá wifi, and Phụ thu / Giảm trừ (amount + reason like "Tiền rác").

Bước 3: Sao chép & Chuyển sang phòng tiếp theo (Seamless Loop):

Itemized Breakdown Card: Lists Tiền phòng, Tiền điện, Tiền nước, Tiền wifi, and Phụ thu/Giảm trừ (if any) with bold right-aligned figures and a highlighted TỔNG CỘNG banner.

Message Format Switcher (2 large toggle buttons):

"Mẫu chi tiết (Rõ ràng)":

Plaintext
🏠 TIỀN NHÀ {ROOM_NAME_UPPER} (Tháng {MM/YYYY})
- Số điện: {oldElec} → {newElec} ({usedKwh} ký x {elecRateShort}) = {elecTotalShort}
- Tiền phòng: {baseRentShort}
- Tiền điện: {elecTotalShort}
- Tiền nước ({people} người): {waterTotalShort}
- Tiền wifi ({people} người): {wifiTotalShort}
{optionalAdjustmentLine}
👉 Tổng cộng: {grandTotalFormatted} ({grandTotalShort}) {closingPhrase}!
"Mẫu ngắn gọn (Như tin nhắn cũ)":

Plaintext
Số điện cũ {oldElec} số điện mới {newElec}
Tiền phòng {baseRentShort} tiền điện {elecTotalShort} tiền nước {waterTotalShort} tiền wifi {wifiTotalShort}
Tổng cộng {grandTotalShort} {closingPhrase}
Message Preview Box: High-contrast box displaying the generated text.

Continuous Workflow Action Buttons:

Primary Giant Button (h-16 bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-extrabold rounded-xl shadow-md):

Label: "SAO CHÉP & CHỐT SỔ {ROOM_NAME_UPPER}"

Behavior on click:

Copies the generated message to clipboard.

Updates room.lastElectricity = newElec, room.lastBilledMonth = currentMonth, and room.lastBilledAmount = grandTotal in localStorage.

Saves/updates the entry in BillHistoryItem[].

Reveals a high-visibility Next-Room Action Card directly below:

Confirmation text: "✅ Đã sao chép tin nhắn & chốt sổ {ROOM_NAME}! Mở Zalo bấm 'Dán' để gửi."

If there is another unbilled room this month, show a giant button (h-14 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-xl w-full mt-3): "TÍNH TIẾP {NEXT_UNBILLED_ROOM_NAME} →". Tapping it switches to that room, smoothly scrolls to the top of the page, and focuses the Số điện mới field!

If all rooms for the month are completed, show a celebratory green banner: "🎉 Tuyệt vời! Bạn đã tính xong toàn bộ {totalRooms} phòng trong tháng này!".

Secondary Button (h-12 bg-white border-2 border-slate-300 text-slate-700 text-base font-semibold rounded-xl mt-2):

Label: "Chỉ sao chép nháp (chưa chốt số điện)" — copies text to clipboard without overwriting lastElectricity or marking the room complete.

View 2: Quản lý phòng & Giá
Cài đặt đơn giá chung:

Large inputs with thousand-separator formatting for Giá điện (đ/ký), Giá nước (đ/người), Giá wifi (đ/người), and Lời chào cuối tin nhắn ("nha con"). Auto-saves with a clear "Đã lưu tự động" badge.

Danh sách phòng trọ (Hỗ trợ thêm nhanh nhiều phòng):

Cards for each room showing Room Name, Tiền phòng, Số người mặc định, and Số điện cũ gần nhất.

Large "+ Thêm phòng mới" button, plus "Sửa" and "Xóa" buttons (with Vietnamese confirmation prompt).

Lịch sử chốt sổ & Sao lưu dữ liệu:

Searchable/filterable list of recent finalized bills with a "Sao chép lại" button on each item.

"Tải file sao lưu dữ liệu" (Export JSON) and "Khôi phục từ file" (Import JSON) buttons.