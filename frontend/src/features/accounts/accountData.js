

const AVATAR_TONES = {
  ADMIN: 'bg-violet-100 text-violet-700',
  DOCTOR: 'bg-teal-100 text-teal-700',
  RECEPTIONIST: 'bg-blue-100 text-blue-700',
  TECHNICIAN: 'bg-amber-100 text-amber-700',
  CASHIER: 'bg-rose-100 text-rose-700',
};

export function avatarTone(role) {
  return AVATAR_TONES[role] || 'bg-slate-100 text-slate-600';
}

// "Trần Văn An" → "TA"
export function initialsOf(fullName = '') {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

// Bỏ dấu tiếng Việt để "nguyen" khớp "Nguyễn" (UC-5).
export function normalizeSearch(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

const DATE_FORMAT = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const TIME_FORMAT = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });

export function formatDate(iso) {
  return iso ? DATE_FORMAT.format(new Date(iso)) : '—';
}

export function formatTime(iso) {
  return iso ? TIME_FORMAT.format(new Date(iso)) : '';
}

export function accountExpiryState(iso, now = new Date()) {
  if (!iso) return 'UNLIMITED';
  const remaining = new Date(iso).getTime() - now.getTime();
  if (remaining <= 0) return 'EXPIRED';
  return remaining <= 30 * 24 * 60 * 60 * 1000 ? 'EXPIRING' : 'VALID';
}

export function formatAccessSchedule(schedule) {
  if (!schedule) return 'Không giới hạn';
  const labels = { MON: 'T2', TUE: 'T3', WED: 'T4', THU: 'T5', FRI: 'T6', SAT: 'T7', SUN: 'CN' };
  return `${schedule.days.map((day) => labels[day] || day).join(', ')} · ${schedule.startTime}–${schedule.endTime}`;
}

// "0901000002" → "0901 000 002"
export function formatPhone(phone = '') {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 ? `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}` : phone;
}

export function percentOf(part, total) {
  if (!total) return '0%';
  return `${((part / total) * 100).toFixed(1).replace('.0', '')}%`;
}

// Admin khởi tạo sẵn và thao tác hệ thống không có người thực hiện.
export function actorName(accountNames, accountId) {
  if (!accountId) return 'Hệ thống';
  return accountNames?.get(accountId) || `tài khoản ${accountId.slice(0, 8)}…`;
}

export const ROLE_MAP = {
  ADMIN: { label: 'Quản trị viên', color: 'bg-[#f1edfd] text-[#7c5cdb] border-[#e2d9fb]', chart: '#9b7cf4' },
  DOCTOR: { label: 'Bác sĩ', color: 'bg-[#e3f6ec] text-[#1f9d68] border-[#c6ebd8]', chart: '#4fd1c0' },
  RECEPTIONIST: { label: 'Lễ tân', color: 'bg-[#e8f0fe] text-[#3b6fd8] border-[#cfdffb]', chart: '#5aa7f2' },
  TECHNICIAN: { label: 'Kỹ thuật viên', color: 'bg-[#fdf3e1] text-[#c98a1b] border-[#f8e2b8]', chart: '#f7b955' },
  CASHIER: { label: 'Thu ngân', color: 'bg-[#fde8ec] text-[#d9466a] border-[#f9ccd6]', chart: '#f37b8f' },
};

export const ROLE_LABELS = Object.fromEntries(
  Object.entries(ROLE_MAP).map(([key, value]) => [key, value.label]),
);

export const STATUS_LABELS = { ACTIVE: 'Hoạt động', LOCKED: 'Đã khóa' };
export const PAGE_SIZE_OPTIONS = [10, 20, 50];
export const GENDER_LABELS = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' };

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tổng quan', iconName: 'LayoutGrid' },
  { id: 'reports', label: 'Báo cáo thống kê', iconName: 'ClipboardList' },
  { id: 'departments', label: 'Khoa / Phòng', iconName: 'Building2' },
  { id: 'schedules', label: 'Lịch trực', iconName: 'CalendarDays' },
  { id: 'services', label: 'Dịch vụ', iconName: 'BriefcaseMedical' },
  { id: 'lab-parameters', label: 'Chỉ số xét nghiệm', iconName: 'FlaskConical' },
  { id: 'medicines', label: 'Danh mục thuốc', iconName: 'Pill' },
  {
    id: 'medical-records', label: 'Hồ sơ bệnh án', iconName: 'FileHeart',
    children: [
      { id: 'record-archive', label: 'Lưu trữ hồ sơ' },
    ],
  },
  {
    id: 'administration', label: 'Quản trị hệ thống', iconName: 'Settings2',
    children: [
      { id: 'accounts', label: 'Quản lý tài khoản' },
      { id: 'audit', label: 'Nhật ký hệ thống' },
    ],
  },
  { id: 'hospital-information', label: 'Thông tin bệnh viện', iconName: 'Hospital' },
];

export const ROLE_PERMISSIONS = {
  ADMIN: {
    modules: ['Tài khoản', 'Khoa / Phòng', 'Dịch vụ & giá', 'Báo cáo thống kê'],
    actions: ['Xem, tạo, cập nhật tài khoản', 'Phân quyền', 'Khóa / mở khóa', 'Đặt lại mật khẩu', 'Quản lý khoa', 'Quản lý phòng', 'Phân công nhân sự', 'Quản lý dịch vụ', 'Cập nhật giá', 'Xem thống kê', 'Xuất báo cáo'],
  },
  RECEPTIONIST: {
    modules: ['Bệnh nhân', 'Tiếp đón'],
    actions: ['Tìm kiếm bệnh nhân', 'Tạo, cập nhật hồ sơ hành chính', 'Kiểm tra thẻ BHYT', 'Đăng ký khám', 'In phiếu khám', 'Xem tình trạng phòng khám'],
  },
  DOCTOR: {
    modules: ['Khám bệnh', 'Bệnh án', 'Cận lâm sàng'],
    actions: ['Xem danh sách chờ khám', 'Gọi bệnh nhân', 'Ghi nhận khám', 'Chuyển phòng', 'Chỉ định cận lâm sàng', 'Xem kết quả cận lâm sàng', 'Kết luận khám', 'Kê đơn thuốc', 'Hẹn tái khám', 'Đóng bệnh án', 'Xem, xuất bệnh án'],
  },
  TECHNICIAN: {
    modules: ['Cận lâm sàng'],
    actions: ['Xem danh sách chờ', 'Tiếp nhận chỉ định', 'Thực hiện dịch vụ', 'Nhập và gửi kết quả', 'In kết quả'],
  },
  CASHIER: {
    modules: ['Thanh toán'],
    actions: ['Xem phiếu chờ thanh toán', 'Tìm kiếm, xem lịch sử', 'Xác nhận thanh toán', 'In biên lai'],
  },
};

export const LOGIN_EVENT_LABELS = {
  LOGIN_SUCCEEDED: 'Đăng nhập thành công',
  LOGOUT: 'Đăng xuất',
  LOGIN_FAILED: 'Đăng nhập thất bại',
  LOGIN_THROTTLED: 'Tạm chặn đăng nhập do sai mật khẩu nhiều lần',
};

// Tên các thao tác trong lịch sử thay đổi (UC-6).
export const CHANGE_ACTION_LABELS = {
  CREATE: 'Tạo tài khoản',
  UPDATE: 'Cập nhật thông tin',
  LOCK: 'Khóa tài khoản',
  UNLOCK: 'Mở khóa tài khoản',
};

// Tên các trường trong lịch sử thay đổi.
export const CHANGE_FIELD_LABELS = {
  fullName: 'Họ và tên',
  academicTitle: 'Học hàm / học vị',
  dateOfBirth: 'Ngày sinh',
  gender: 'Giới tính',
  phoneNumber: 'Số điện thoại',
  email: 'Email',
  address: 'Địa chỉ',
  role: 'Vai trò',
  status: 'Trạng thái',
  lockReason: 'Lý do khóa',
  practiceLicenseNo: 'Số giấy phép hành nghề',
  maLienthongBacsi: 'Mã liên thông bác sĩ',
  // Lịch sử chỉ lưu "***" cho trường này, không lưu số thật.
  citizenId: 'Số định danh cá nhân',
};
