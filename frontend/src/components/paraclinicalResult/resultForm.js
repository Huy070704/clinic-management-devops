// UC-67: quy tac form ket qua: danh gia chi so, kiem tra du lieu, kiem tra file
import { QUALITATIVE_LABELS, QUALITATIVE_OPTIONS, RESULT_TEMPLATES } from './resultMockData';
import { composeDescription, normalSections, sectionsFor } from './resultSections';

// anh: toi da 10 anh, chi JPG / PNG, moi anh toi da 10 MB
export const MAX_FILES = 10;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png'];

// thong bao theo bang System Messages
export const MSG = {
  required: (field) => `Vui lòng nhập ${field}.`, // MSG02
  imageRequired: 'Vui lòng tải lên ít nhất 1 ảnh kết quả.',  format: (field) => `${field} không đúng định dạng.`, // MSG05
  confirmSubmit: 'Bạn có chắc muốn gửi kết quả? Sau khi gửi, kết quả bị khóa và không thể sửa.', // MSG06
  notPerformer: 'Bạn không có quyền thực hiện thao tác này. Chỉ người thực hiện dịch vụ mới được nhập kết quả.', // MSG13
  submitted: 'Kết quả đã được gửi nên không thể sửa nữa.', // MSG61
  saved: 'Đã lưu kết quả và gửi cho bác sĩ chỉ định.', // MSG29
  draftSaved: 'Đã lưu nháp kết quả.', // MSG03
  fixFields: 'Vui lòng sửa các ô được đánh dấu.',
  // UC-68: thong bao loi in (tu dat, MSG52 trong SRS la cua UC khac)
  printFailed: 'Không thể in phiếu kết quả. Vui lòng kiểm tra máy in và thử lại.',
  clinicMissing: 'Chưa cấu hình thông tin phòng khám (UC-77) nên chưa in được phiếu kết quả.',
  printerOnly: 'Chỉ người thực hiện dịch vụ mới in phiếu kết quả.',
};

export const KIND_LABEL = { LAB: 'Xét nghiệm', IMAGING: 'Chẩn đoán hình ảnh', FUNCTIONAL: 'Thăm dò chức năng' };

// nhan + mau cho danh gia chi so (binh thuong / thap / cao)
export const INTERPRETATION = {
  NORMAL: { label: 'Bình thường', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  HIGH: { label: 'Cao ↑', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  LOW: { label: 'Thấp ↓', className: 'bg-sky-50 text-sky-700 border-sky-200' },
  ABNORMAL: { label: 'Bất thường', className: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export function isLab(order) {
  return order.kind === 'LAB';
}

// phieu co anh tren mau in: noi soi, sieu am (giong backend IMAGE_FORMS)
export const IMAGE_FORMS = ['ENDOSCOPY', 'ULTRASOUND'];

export function hasImages(order) {
  return IMAGE_FORMS.includes(order.printForm);
}

// doi chuoi thanh so, nhan ca "6,2" va "6.2"; khong phai so thi null
export function parseNumber(text) {
  const normalized = String(text ?? '').trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  return Number(normalized);
}

// khoang tham chieu dang chu de hien thi
export function formatReference(ref) {
  if (!ref) return '';
  switch (ref.type) {
    case 'RANGE': return `${ref.low} – ${ref.high}`;
    case 'UPPER': return `< ${ref.high}`;
    case 'LOWER': return `> ${ref.low}`;
    case 'QUALITATIVE': return ref.normal.map(qualitativeLabel).join(', ');
    default: return '';
  }
}

export function qualitativeLabel(value) {
  return QUALITATIVE_LABELS[value] ?? value;
}

// cac lua chon cua 1 chi so dinh tinh: lay tu allowedValues cua chi so (giong backend kiem tra khi gui)
export function qualitativeOptions(parameter) {
  const allowed = parameter?.allowedValues;
  if (!Array.isArray(allowed) || allowed.length === 0) return QUALITATIVE_OPTIONS;
  return allowed.map((value) => ({ value, label: qualitativeLabel(value) }));
}

// danh gia gia tri vua nhap: NORMAL / LOW / HIGH / ABNORMAL (giong backend)
export function interpret(parameter, value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const { ref } = parameter;
  if (parameter.valueType === 'QUALITATIVE') {
    if (!ref || ref.type !== 'QUALITATIVE') return null;
    return ref.normal.includes(value) ? 'NORMAL' : 'ABNORMAL';
  }
  const number = parseNumber(value);
  if (number === null || !ref) return null;
  if ((ref.type === 'RANGE' || ref.type === 'LOWER') && number < ref.low) return 'LOW';
  if ((ref.type === 'RANGE' || ref.type === 'UPPER') && number > ref.high) return 'HIGH';
  if (ref.type === 'UPPER' && number === ref.high) return 'HIGH';
  if (ref.type === 'LOWER' && number === ref.low) return 'LOW';
  return 'NORMAL';
}

// form xet nghiem rong
export function emptyLabResult(order) {
  return {
    receivedAt: '',
    instrumentId: '',
    values: Object.fromEntries(order.parameters.map((p) => [p.code, ''])),
    conclusion: '',
    note: '',
  };
}

// form mo ta (hinh anh, tham do) rong
export function emptyDescriptiveResult() {
  return {
    technique: '', description: '', conclusion: '', readingDoctor: '', files: [],
    instrumentId: '',
  };
}

// bo cac truong null cua ban nhap (de khong de null len form rong)
function withoutBlanks(saved) {
  return Object.fromEntries(Object.entries(saved ?? {}).filter(([, value]) => value !== null && value !== undefined));
}

// form cua 1 phieu: ban nhap da luu hoac form rong
export function resultToForm(order) {
  const saved = order.result;
  if (isLab(order)) {
    const empty = emptyLabResult(order);
    if (!saved) return empty;
    return { ...empty, ...withoutBlanks(saved), values: { ...empty.values, ...withoutBlanks(saved.values) } };
  }
  // moi phieu mo ta chi co 1 o mo ta tu do; ban nhap cu chia tung vi tri da duoc gop san vao description
  const { sections: oldSections, ...form } = {
    ...emptyDescriptiveResult(), ...withoutBlanks(saved), files: saved?.files ?? [],
  };
  // ban nhap cu chi luu tung vi tri: gop vao o mo ta de khong mat noi dung (bo vi tri de trong)
  if (!form.description?.trim() && oldSections && sectionsFor(order)) {
    const filled = Object.fromEntries(Object.entries(oldSections).filter(([, value]) => String(value ?? '').trim()));
    const lines = composeDescription(order, filled).split('\n')
      .filter((line) => !/:\s*(mmHg)?\s*$/.test(line));
    form.description = lines.join('\n');
  }
  return form;
}

// form khi luu / in
export function formForSave(order, form) {
  return form;
}

// mau ket qua binh thuong cua dich vu
export function templateFor(order) {
  const template = RESULT_TEMPLATES[order.serviceCode] ?? {};
  // noi soi / dien tim: dien san mo ta binh thuong theo tung vi tri vao o mo ta (vi tri nao khong lam thi xoa dong do)
  if (sectionsFor(order)) {
    return { description: composeDescription(order, normalSections(order)), conclusion: template.conclusion };
  }
  return template.description ? template : null;
}

// kiem tra truoc khi gui, tra ve loi theo tung truong
// phieu CT/MRI: bat buoc ky thuat chup, giong backend
const TECHNIQUE_FORMS = ['CT', 'MRI'];

export const RECEIVED_IN_FUTURE = 'Giờ nhận mẫu không được sau thời điểm hiện tại.';
export const RECEIVED_BEFORE_ORDER = 'Giờ nhận mẫu không được trước thời điểm chỉ định.';

// gio nhan mau o tuong lai thi bao loi (giong backend, ap dung ca luu nhap va gui); hop le / de trong thi ''
// BR-104: khong o tuong lai, khong truoc thoi diem chi dinh (so theo phut vi o nhap chi co den phut)
export function receivedAtError(form, now = new Date(), orderedAt = null) {
  const value = String(form.receivedAt ?? '').trim();
  if (!value) return '';
  const received = new Date(value);
  if (Number.isNaN(received.getTime())) return '';
  if (received.getTime() > now.getTime()) return RECEIVED_IN_FUTURE;
  const ordered = orderedAt ? new Date(orderedAt) : null;
  if (ordered && !Number.isNaN(ordered.getTime())) {
    ordered.setSeconds(0, 0);
    if (received.getTime() < ordered.getTime()) return RECEIVED_BEFORE_ORDER;
  }
  return '';
}

export function validateResult(order, form, now = new Date()) {
  const errors = {};
  if (isLab(order)) {
    // xet nghiem: bat buoc gio nhan mau khi gui, khong duoc o tuong lai (giong backend)
    if (!String(form.receivedAt ?? '').trim()) errors.receivedAt = MSG.required('thời gian nhận mẫu');
    else if (receivedAtError(form, now, order.orderedAt)) errors.receivedAt = receivedAtError(form, now, order.orderedAt);
    order.parameters.forEach((parameter) => {
      const value = form.values[parameter.code];
      const key = `value:${parameter.code}`;
      if (!String(value ?? '').trim()) {
        // chi so khong bat buoc (Admin cau hinh) thi duoc de trong, giong backend
        if (parameter.required !== false) errors[key] = 'Bắt buộc';
      } else if (parameter.valueType === 'NUMERIC' && parseNumber(value) === null) {
        errors[key] = 'Phải là số';
      } else if (parameter.valueType === 'QUALITATIVE'
        && !qualitativeOptions(parameter).some((option) => option.value === value)) {
        errors[key] = 'Giá trị không hợp lệ';
      }
    });
  } else if (!form.description.trim()) {
    errors.description = MSG.required('mô tả kết quả');
  }
  if (TECHNIQUE_FORMS.includes(order.printForm) && !form.technique?.trim()) {
    errors.technique = MSG.required('kỹ thuật');
  }
  // noi soi, sieu am: bat buoc it nhat 1 anh (giong backend); phieu khac khong co anh
  if (hasImages(order) && !(form.files ?? []).length) errors.files = MSG.imageRequired;
  if (!form.conclusion.trim()) errors.conclusion = MSG.required('kết luận');
  return errors;
}

// tach file chon thanh file hop le va thong bao loi
export function checkFiles(picked, existingCount) {
  const accepted = [];
  const errors = [];
  Array.from(picked).forEach((file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      errors.push(`${file.name}: chỉ nhận ảnh JPG hoặc PNG.`);
    } else if (file.size > MAX_FILE_BYTES) {
      errors.push(`${file.name}: dung lượng vượt quá 10 MB.`);
    } else if (existingCount + accepted.length >= MAX_FILES) {
      errors.push(`${file.name}: chỉ được đính kèm tối đa ${MAX_FILES} file.`);
    } else {
      accepted.push(file);
    }
  });
  return { accepted, errors };
}

export function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ngay dang "Ngay 05 thang 10 nam 2026" de in phieu
export function formatLongDate(iso) {
  if (!iso) return 'Ngày …… tháng …… năm ……';
  const date = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `Ngày ${pad(date.getDate())} tháng ${pad(date.getMonth() + 1)} năm ${date.getFullYear()}`;
}

export function formatTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

const ERROR_MESSAGE = {
  NOT_FOUND: 'Không tìm thấy chỉ định.',
  REQUEST_VALIDATION_FAILED: MSG.fixFields,
  RESULT_NOT_EDITABLE: 'Chỉ định chưa được xác nhận thực hiện nên chưa thể nhập kết quả.',
  CLINIC_FACILITY_NOT_CONFIGURED: MSG.clinicMissing,
  INSTRUMENT_UNAVAILABLE: 'Máy thực hiện đã chọn hiện không còn khả dụng. Vui lòng chọn mục khác.', // MSG40
  NOT_PERFORMER: MSG.notPerformer,
  RESULT_ALREADY_SUBMITTED: MSG.submitted,
  RESULT_IMAGE_INVALID: 'Ảnh không hợp lệ: chỉ nhận ảnh JPG hoặc PNG tối đa 10 MB.',
  RESULT_IMAGE_LIMIT_REACHED: 'Mỗi kết quả chỉ được đính kèm tối đa 10 ảnh.',
  RESULT_IMAGE_NOT_FOUND: 'Ảnh không còn tồn tại. Vui lòng tải lại trang.',
  FILE_STORAGE_NOT_CONFIGURED: 'Chưa cấu hình nơi lưu ảnh (Cloudinary). Vui lòng báo quản trị viên.',
  FILE_STORAGE_UNAVAILABLE: 'Không tải được ảnh lên kho lưu trữ. Vui lòng thử lại.',
};
const FALLBACK = 'Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên.'; // MSG99

// doi loi tai / luu / gui thanh thong bao tieng Viet
// loi tung truong backend tra ve (vd { conclusion: 'Vui long nhap ket luan' }), chi lay cac gia tri chu
export function resultFieldErrors(error) {
  if (error?.code !== 'REQUEST_VALIDATION_FAILED') return {};
  const details = error?.errorResponse?.details;
  if (!details || typeof details !== 'object') return {};
  return Object.fromEntries(Object.entries(details).filter(([, value]) => typeof value === 'string' && value));
}

export function resultErrorMessage(error) {
  const fieldMessages = [...new Set(Object.values(resultFieldErrors(error)))];
  // ke ra loi backend de nguoi dung biet sua gi, ke ca khi o do khong hien tren form
  if (fieldMessages.length) return `${MSG.fixFields} ${fieldMessages.join('; ')}.`.replace('..', '.');
  return ERROR_MESSAGE[error?.code] ?? FALLBACK;
}
