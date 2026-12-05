import { useState } from "react";
import { ApiError } from "../../apis/apiError";
import { normalizeSearch } from './accountData';

// Đổi lỗi backend (ErrorCode + details) thành thông báo tiếng Việt theo SRS.

// Tên field backend → tên field trong form.
const FORM_FIELD = {
  username: "username",
  fullName: "fullName",
  academicTitle: "title",
  practiceLicenseNo: "practiceLicenseNo",
  maLienthongBacsi: "maLienthongBacsi",
  citizenId: "citizenId",
  dateOfBirth: "dateOfBirth",
  gender: "gender",
  phoneNumber: "phone",
  email: "email",
  address: "address",
  password: "password",
  initialPassword: "password",
};

const FIELD_LABEL = {
  username: "Tên đăng nhập",
  fullName: "Họ và tên",
  title: "Học hàm / học vị",
  practiceLicenseNo: "Số giấy phép hành nghề",
  maLienthongBacsi: "Mã liên thông bác sĩ",
  citizenId: "Số định danh cá nhân",
  dateOfBirth: "Ngày sinh",
  gender: "Giới tính",
  phone: "Số điện thoại",
  email: "Email",
  address: "Địa chỉ",
  password: "Mật khẩu",
};

const CODE_MESSAGE = {
  UNAUTHORIZED: "Phiên đăng nhập của bạn đã hết hạn. Vui lòng đăng nhập lại.", // MSG12
  FORBIDDEN: "Bạn không có quyền thực hiện thao tác này.", // MSG13
  SELF_ADMINISTRATION_FORBIDDEN:
    "Bạn không thể thực hiện thao tác này trên tài khoản của chính mình.", // MSG45
  ADMIN_ACCOUNT_PROTECTED:
    "Không thể thực hiện thao tác này đối với tài khoản Admin.", // MSG46
  ACCOUNT_NOT_FOUND: "Không tìm thấy tài khoản.",
  NOT_FOUND: "Không tìm thấy dữ liệu.",
  ACCOUNT_STATE_CONFLICT:
    "Tài khoản vừa được cập nhật. Vui lòng tải lại và thử lại.", // MSG75
  CONCURRENT_MODIFICATION:
    "Tài khoản vừa được cập nhật. Vui lòng tải lại và thử lại.", // MSG75
  ROLE_CHANGE_NOT_ALLOWED: "Vai trò mới phải khác vai trò hiện tại.",
  WORK_IN_PROGRESS:
    "Nhân viên còn lượt khám hoặc chỉ định đang xử lý. Vui lòng hoàn tất trước.", // MSG49
  PASSWORD_POLICY_VIOLATION:
    "Mật khẩu phải dài 8–64 ký tự và không quá 72 byte.", // MSG43
  EMAIL_ALREADY_EXISTS: "Email đã tồn tại trong hệ thống.", // MSG07
  PHONE_ALREADY_EXISTS: "Số điện thoại đã tồn tại trong hệ thống.", // MSG07
  USERNAME_ALREADY_EXISTS: "Tên đăng nhập đã tồn tại trong hệ thống.", // MSG07
  REQUEST_VALIDATION_FAILED:
    "Một số thông tin chưa hợp lệ. Vui lòng kiểm tra lại.",
  MALFORMED_REQUEST:
    "Yêu cầu không hợp lệ. Vui lòng tải lại trang rồi thử lại.",
  // BR-59-17 (câu chữ tạm, chưa có số MSG).
  PRESCRIBER_LINK_CODE_LOCKED:
    "Bác sĩ đang được thêm vào cơ sở trên Hệ thống đơn thuốc quốc gia. Vui lòng xóa bác sĩ khỏi cơ sở trước khi đổi mã liên thông hoặc vai trò.",
};

const FALLBACK_MESSAGE =
  "Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên."; // MSG80
const NETWORK_MESSAGE =
  "Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.";

function fieldMessage(field, reason) {
  const label = FIELD_LABEL[field] || field;
  // BR-62: backend trả INVALID_FORMAT khi chưa đủ 18 tuổi.
  if (field === "dateOfBirth" && reason !== "REQUIRED") return "Ngày sinh không hợp lệ. Nhân viên phải đủ 18 tuổi.";
  switch (reason) {
    case "ALREADY_EXISTS":
      return `${label} đã tồn tại trong hệ thống.`; // MSG07
    case "REQUIRED":
      return `${label} là bắt buộc.`; // MSG02
    case "TOO_LONG":
      if (field === "fullName") return "Vượt quá độ dài tối đa 120 ký tự."; // MSG08 (BR-59)
      if (field === "title") return "Vượt quá độ dài tối đa 50 ký tự."; // MSG08 (BR-62)
      if (field === "maLienthongBacsi") return "Vượt quá độ dài tối đa 50 ký tự."; // MSG08
      return CODE_MESSAGE.PASSWORD_POLICY_VIOLATION; // MSG43
    case "NOT_APPLICABLE":
      return `${label} chỉ áp dụng cho tài khoản Bác sĩ.`;
    case "TOO_SHORT":
      return CODE_MESSAGE.PASSWORD_POLICY_VIOLATION; // MSG43
    default:
      return `${label} không đúng định dạng.`; // MSG05
  }
}

// Lỗi theo từng ô nhập ({ phone: '...' }); rỗng nếu lỗi không gắn với ô nào.
export function accountFieldErrors(error) {
  const details =
    error instanceof ApiError ? error.errorResponse?.details : null;
  if (!details) return {};
  const errors = {};
  Object.entries(details).forEach(([backendField, reason]) => {
    const field = FORM_FIELD[backendField];
    if (field) errors[field] = fieldMessage(field, reason);
  });
  return errors;
}

// BR-97: độ dài lý do (câu chữ tạm vì SRS chưa có thông báo này).
export const REASON_LENGTH_MESSAGE = "Lý do phải có từ 5 đến 500 ký tự.";

export function msg45(action) {
  return `Bạn không thể ${action} tài khoản của chính mình.`;
}

export function msg47(fullName) {
  return `${fullName} đang có lượt khám hoặc dịch vụ đang thực hiện. Vui lòng hoàn tất các công việc này trước.`;
}

// Một câu thông báo cho toast; context điền tên thao tác (MSG45) và họ tên (MSG47).
export function accountErrorMessage(error, { action, fullName } = {}) {
  if (!(error instanceof ApiError)) return FALLBACK_MESSAGE;
  const code = error.errorResponse?.code;
  if (error.errorResponse?.details?.reason === "TOO_SHORT") return REASON_LENGTH_MESSAGE;
  if (code === "SELF_ADMINISTRATION_FORBIDDEN" && action) return msg45(action);
  if (code === "WORK_IN_PROGRESS" && fullName) return msg47(fullName);
  if (!code && error.status === undefined) return NETWORK_MESSAGE;
  const fieldErrors = Object.values(accountFieldErrors(error));
  if (fieldErrors.length > 0) return fieldErrors.join(" ");
  if (
    code === "CONCURRENT_MODIFICATION" &&
    error.errorResponse?.details?.fields === "UNIQUENESS_CONFLICT"
  ) {
    return "Số điện thoại, email hoặc tên đăng nhập đã tồn tại trong hệ thống.";
  }
  return CODE_MESSAGE[code] || FALLBACK_MESSAGE;
}

// Người dùng sửa ô nào thì xóa lỗi server của ô đó.
export function withoutField(errors, field) {
  if (!(field in errors)) return errors;
  const next = { ...errors };
  delete next[field];
  return next;
}

// Kiểm tra form dùng chung cho UC-4, UC-7, UC-8. Quy tắc giống backend; backend vẫn là nơi quyết định.

export const EMPTY_ACCOUNT_FORM = {
  username: '',
  fullName: '',
  title: '',
  practiceLicenseNo: '',
  maLienthongBacsi: '',
  citizenId: '',
  dateOfBirth: '',
  gender: '',
  phone: '',
  email: '',
  address: '',
  role: 'DOCTOR',
};

const USERNAME_PATTERN = /^[a-z0-9._]{4,30}$/;
// BR-59: chữ (có dấu), khoảng trắng, ' và -; 2–120 ký tự.
const FULL_NAME_PATTERN = /^[\p{L}\p{M} '-]+$/u;
const FULL_NAME_MIN = 2;
// BR-62: học hàm gồm chữ, khoảng trắng, dấu chấm, phẩy; tối đa 50 ký tự.
// BR-64: chứng chỉ hành nghề 5–50 ký tự gồm chữ, số, / và -.
export const PRACTICE_LICENSE_PATTERN = /^[\p{L}\p{N}/-]{5,50}$/u;
// BR-49, BR-65: mã liên thông bác sĩ chỉ gồm chữ và số.
export const MA_LIENTHONG_BACSI_PATTERN = /^[A-Za-z0-9]+$/;
const MA_LIENTHONG_BACSI_MAX = 50;
// BR-59-16: số định danh của bác sĩ gồm 12 chữ số.
export const CITIZEN_ID_PATTERN = /^[0-9]{12}$/;
export const ACADEMIC_TITLE_PATTERN = /^[\p{L}\p{M} .,]+$/u;
const FULL_NAME_MAX = 120;
const PHONE_PATTERN = /^(?:03[2-9]|05[2689]|07[06789]|08[1-689]|09[0-46-9])\d{7}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const UNDERAGE_MESSAGE = 'Ngày sinh không hợp lệ. Nhân viên phải đủ 18 tuổi.';

// Ngày hôm nay (yyyy-mm-dd) theo giờ Việt Nam.
function clinicToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
}

// Ngày sinh muộn nhất để đủ 18 tuổi vào `today`. Giống LocalDate.minusYears(18) của backend:
// 29/2 lùi về 28/2 nếu năm đó không nhuận.
export function latestAdultBirthDate(today) {
  const [year, month, day] = today.split('-').map(Number);
  const target = year - 18;
  const lastDay = new Date(Date.UTC(target, month, 0)).getUTCDate();
  const pad = (n) => String(n).padStart(2, '0');
  return `${target}-${pad(month)}-${pad(Math.min(day, lastDay))}`;
}

// BR-59: bỏ khoảng trắng thừa trong họ tên, giống backend.
export function normalizeFullName(value) {
  return value.trim().replace(/\s+/g, ' ');
}

export function accountToForm(account) {
  return {
    username: account.username || '',
    fullName: account.fullName || '',
    title: account.title || '',
    practiceLicenseNo: account.practiceLicenseNo || '',
    maLienthongBacsi: account.maLienthongBacsi || '',
    citizenId: account.citizenId || '',
    dateOfBirth: account.dateOfBirth || '',
    gender: account.gender || '',
    phone: account.phone || '',
    email: account.email || '',
    address: account.address || '',
    role: account.role,
  };
}

const msg02 = (field) => `${field} là bắt buộc.`;
const msg05 = (field) => `${field} không đúng định dạng.`;
const msg07 = (field) => `${field} đã tồn tại trong hệ thống.`;
const msg08 = (max) => `Vượt quá độ dài tối đa ${max} ký tự.`;

function isEmailTaken(email, accounts, exceptId) {
  const value = normalizeSearch(email);
  return value !== '' && accounts.some((a) => a.id !== exceptId && normalizeSearch(a.email || '') === value);
}

function isUsernameTaken(username, accounts) {
  const value = username.trim().toLowerCase();
  return value !== '' && accounts.some((a) => a.username === value);
}

// Trả về { field: message }; `fields` giới hạn các ô màn hình được sửa (UC-4 chỉ sửa SĐT và email).
export function validateAccountForm(form, { accounts = [], exceptId, fields, today = clinicToday() }) {
  const errors = {};
  const check = (field, message) => {
    if ((!fields || fields.includes(field)) && message) errors[field] = message;
  };

  // MSG02 bắt buộc, MSG05 sai định dạng, MSG07 trùng, MSG08 quá dài.
  const username = form.username.trim().toLowerCase();
  check('username',
    !username ? msg02('Tên đăng nhập')
      : !USERNAME_PATTERN.test(username) ? msg05('Tên đăng nhập')
        : isUsernameTaken(username, accounts) ? msg07('Tên đăng nhập') : null);

  const fullName = normalizeFullName(form.fullName);
  const fullNameLength = [...fullName].length;
  check('fullName',
    !fullName ? msg02('Họ và tên')
      : fullNameLength > FULL_NAME_MAX ? msg08(FULL_NAME_MAX)
        : fullNameLength < FULL_NAME_MIN || !FULL_NAME_PATTERN.test(fullName) ? msg05('Họ và tên') : null);

  const needsAcademicTitle = form.role === 'DOCTOR' || form.role === 'TECHNICIAN';
  check('title', needsAcademicTitle && !form.title.trim()
    ? msg02('Học hàm / học vị')
    : form.title.trim().length > 50 ? msg08(50)
      : form.title.trim() && !ACADEMIC_TITLE_PATTERN.test(form.title.trim()) ? msg05('Học hàm / học vị') : null);
  check('practiceLicenseNo', needsAcademicTitle && !form.practiceLicenseNo.trim()
    ? msg02('Số giấy phép hành nghề')
    : form.practiceLicenseNo.trim() && !PRACTICE_LICENSE_PATTERN.test(form.practiceLicenseNo.trim())
      ? msg05('Số giấy phép hành nghề') : null);
  // Không bắt buộc, chỉ dành cho bác sĩ.
  const maLienthongBacsi = (form.maLienthongBacsi || '').trim();
  check('maLienthongBacsi', !maLienthongBacsi || form.role !== 'DOCTOR' ? null
    : maLienthongBacsi.length > MA_LIENTHONG_BACSI_MAX ? msg08(MA_LIENTHONG_BACSI_MAX)
      : !MA_LIENTHONG_BACSI_PATTERN.test(maLienthongBacsi) ? msg05('Mã liên thông bác sĩ') : null);
  // Không bắt buộc, chỉ dành cho bác sĩ (UC-08).
  const citizenId = (form.citizenId || '').trim();
  check('citizenId', !citizenId || form.role !== 'DOCTOR' || CITIZEN_ID_PATTERN.test(citizenId) ? null
    : msg05('Số định danh cá nhân'));
  // BR-62: nhân viên phải đủ 18 tuổi.
  check('dateOfBirth', form.dateOfBirth && form.dateOfBirth > latestAdultBirthDate(today) ? UNDERAGE_MESSAGE : null);
  check('address', form.address.trim().length > 255 ? msg08(255) : null);
  const phone = form.phone.trim();
  check('phone',
    !phone ? msg02('Số điện thoại')
      : !PHONE_PATTERN.test(phone) ? msg05('Số điện thoại') : null);

  const email = form.email.trim();
  // Email không bắt buộc; chỉ kiểm tra khi có nhập.
  check('email',
    !email ? null
      : email.length > 100 ? msg08(100)
        : !EMAIL_PATTERN.test(email) ? msg05('Email')
          : isEmailTaken(email, accounts, exceptId) ? msg07('Email') : null);

  return errors;
}

// Giá trị đã trim, đúng dạng danh sách tài khoản lưu.
export function formToAccountFields(form) {
  return {
    fullName: normalizeFullName(form.fullName),
    title: form.title.trim() || undefined,
    practiceLicenseNo: form.practiceLicenseNo.trim() || undefined,
    dateOfBirth: form.dateOfBirth || undefined,
    gender: form.gender || undefined,
    phone: form.phone.trim(),
    email: form.email.trim(),
    address: form.address.trim() || undefined,
  };
}

// Hook dùng chung cho form tạo (UC-7) và sửa (UC-8) tài khoản:
// giữ giá trị form, kiểm tra lỗi, và hiện lỗi server dưới từng ô.
export function useAccountForm(initialForm, rules) {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const errors = validateAccountForm(form, rules);
  const hasErrors = Object.keys(errors).length > 0;
  const shownErrors = { ...(touched ? errors : {}), ...serverErrors };

  function handleChange(field, value) {
    setServerErrors((prev) => withoutField(prev, field));
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // Chỉ gọi save khi form hợp lệ; lỗi server được gắn vào ô tương ứng.
  async function submit(save) {
    setTouched(true);
    if (hasErrors) return;
    setSubmitError('');
    setServerErrors({});
    try {
      await save(form);
    } catch (error) {
      setServerErrors(accountFieldErrors(error));
      setSubmitError(accountErrorMessage(error));
    }
  }

  function reset(next = initialForm) {
    setForm(next);
    setTouched(false);
    setServerErrors({});
    setSubmitError('');
  }

  return { form, errors, hasErrors, touched, shownErrors, submitError, setSubmitError, handleChange, submit, reset };
}
