// Tab "Đã hoàn thành" (UC-67, UC-68): ngay theo gio Asia/Ho_Chi_Minh, khong phu thuoc mui gio may tinh

export const CLINIC_TIME_ZONE = 'Asia/Ho_Chi_Minh';
export const PRINT_OWNER_ONLY = 'Chỉ người thực hiện dịch vụ mới in phiếu kết quả';

// ngay (YYYY-MM-DD) theo gio phong kham, lui lai `daysBack` ngay
export function clinicDate(now = new Date(), daysBack = 0) {
  const shifted = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);
  // en-CA cho dang YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CLINIC_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(shifted);
}

// khoang ngay cua nut chon nhanh: Hom nay / 7 ngay qua (tinh ca hom nay)
export function quickRange(kind, now = new Date()) {
  const today = clinicDate(now);
  if (kind === 'LAST_7_DAYS') return { fromDate: clinicDate(now, 6), toDate: today };
  return { fromDate: today, toDate: today };
}

// thoi diem gui KQ: dd/MM/yyyy HH:mm gio VN
export function formatSubmittedAt(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: CLINIC_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).map((part) => [part.type, part.value]));
  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`;
}

// nhan cua 1 KTV trong dropdown: chinh minh co them "(Tôi)"
export function performerLabel(performer) {
  return performer.current ? `${performer.name} (Tôi)` : performer.name;
}
