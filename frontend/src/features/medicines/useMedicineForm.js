import { msg02, msg05, msg08, MSG12, MSG13, MSG80, msg07, msg39, msg40, msg75 } from '../services/useServiceForm';
import { ApiError } from '../../apis/apiError';

// Form state, client validation and requests of the medicine form (UC-82, UC-83). The rules mirror BR-79 for
// feedback only; the backend enforces them.

export const LIMITS = {
  code: 50,
  registrationNumber: 20,
  insuranceCode: 255,
  name: 255,
  activeIngredient: 500,
  strength: 255,
  unit: 50,
};

export const FIELD_LABELS = {
  code: 'Mã thuốc',
  registrationNumber: 'Số đăng ký',
  insuranceCode: 'Mã thuốc theo danh mục BHYT',
  name: 'Tên thuốc',
  activeIngredient: 'Hoạt chất',
  strength: 'Hàm lượng',
  route: 'Đường dùng',
  unit: 'Đơn vị tính',
  controlGroup: 'Nhóm kiểm soát',
};

const REQUIRED = ['code', 'registrationNumber', 'name', 'activeIngredient', 'strength', 'route', 'unit', 'controlGroup'];
const MIN_TWO = ['name', 'activeIngredient'];
const CODE_PATTERN = /^[A-Z0-9-]+$/;

export const EMPTY_MEDICINE_FORM = {
  code: '',
  registrationNumber: '',
  insuranceCode: '',
  name: '',
  activeIngredient: '',
  strength: '',
  route: '',
  unit: '',
  controlGroup: '',
};

export function medicineToForm(medicine) {
  return {
    code: medicine.code,
    registrationNumber: medicine.registrationNumber,
    insuranceCode: medicine.insuranceCode ?? '',
    name: medicine.name,
    activeIngredient: medicine.activeIngredient,
    strength: medicine.strength,
    route: medicine.route,
    unit: medicine.unit,
    controlGroup: medicine.controlGroup,
  };
}

/** Field errors of the form; editing skips the code, which cannot change (I1-D46). */
export function validateMedicineForm(form, { editing = false } = {}) {
  const errors = {};
  Object.keys(EMPTY_MEDICINE_FORM).forEach((field) => {
    if (editing && field === 'code') return;
    const value = String(form[field] ?? '').trim();
    if (value === '') {
      if (REQUIRED.includes(field)) errors[field] = msg02(FIELD_LABELS[field]); // MSG02
      return;
    }
    if (LIMITS[field] && value.length > LIMITS[field]) errors[field] = msg08(LIMITS[field]); // MSG08
    else if (MIN_TWO.includes(field) && value.length < 2) errors[field] = msg05(FIELD_LABELS[field]); // MSG05
    // BR-79: chi chu in hoa, chu so, gach ngang (o nhap tu doi sang chu in hoa khi go)
    else if (field === 'code' && !CODE_PATTERN.test(value)) errors[field] = msg05(FIELD_LABELS[field]);
  });
  return errors;
}

function trimmed(form) {
  return {
    registrationNumber: form.registrationNumber.trim(),
    insuranceCode: form.insuranceCode.trim() === '' ? null : form.insuranceCode.trim(),
    name: form.name.trim(),
    activeIngredient: form.activeIngredient.trim(),
    strength: form.strength.trim(),
    route: form.route,
    unit: form.unit.trim(),
    controlGroup: form.controlGroup,
  };
}

/** UC-82 request; the server also upper-cases the code. */
export function formToCreateRequest(form) {
  return { code: form.code.trim().toUpperCase(), ...trimmed(form) };
}

/** UC-83 request with the version the form was loaded with. */
export function formToUpdateRequest(form, version) {
  return { ...trimmed(form), version };
}

// Maps medicine API failures to Vietnamese messages; raw backend messages are never shown.

const COMMON_MESSAGE = {
  UNAUTHORIZED: MSG12,
  FORBIDDEN: MSG13,
};

function codeOf(error) {
  return error instanceof ApiError ? error.errorResponse?.code : undefined;
}

/** UC-81 load failures. */
export function medicineLoadErrorMessage(error) {
  return COMMON_MESSAGE[codeOf(error)] || MSG80;
}

/** Field errors and one summary message for a failed create or update (UC-82, UC-83). */
export function medicineSaveErrors(error) {
  if (!(error instanceof ApiError)) return { fields: {}, message: MSG80 };
  const code = codeOf(error);
  const fields = {};
  let message = COMMON_MESSAGE[code] || null;

  if (code === 'MEDICINE_CODE_ALREADY_EXISTS') {
    fields.code = msg07(FIELD_LABELS.code); // MSG07
  } else if (code === 'MEDICINE_REGISTRATION_NUMBER_ALREADY_EXISTS') {
    fields.registrationNumber = msg07(FIELD_LABELS.registrationNumber); // MSG07
  } else if (code === 'CONCURRENT_MODIFICATION') {
    message = msg75('Thuốc'); // MSG75
  } else if (code === 'MEDICINE_NOT_FOUND') {
    message = msg39('thuốc'); // MSG39
  } else if (code === 'REQUEST_VALIDATION_FAILED') {
    const details = error.errorResponse?.details ?? {};
    Object.keys(details).forEach((field) => {
      if (field === 'route') fields.route = msg40(FIELD_LABELS.route); // MSG40: not in the route list
      else if (FIELD_LABELS[field]) fields[field] = msg05(FIELD_LABELS[field]); // MSG05
    });
    if (Object.keys(fields).length === 0) message = MSG80;
  } else if (!message) {
    message = MSG80;
  }
  return { fields, message };
}

/** One message for a failed status change (UC-84). */
export function medicineStatusErrorMessage(error) {
  const code = codeOf(error);
  if (COMMON_MESSAGE[code]) return COMMON_MESSAGE[code];
  if (code === 'CONCURRENT_MODIFICATION') return msg75('Thuốc'); // MSG75
  if (code === 'MEDICINE_NOT_FOUND') return msg39('thuốc'); // MSG39
  return MSG80;
}
