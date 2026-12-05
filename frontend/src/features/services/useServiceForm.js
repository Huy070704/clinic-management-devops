import { ApiError } from '../../apis/apiError';

// Report 3 system messages used by the service screens (UC-20 to UC-25), word for word.

export const MSG01 = 'Không tìm thấy kết quả.';
export const msg02 = (field) => `${field} là bắt buộc.`;
export const msg03 = (item) => `${item} cập nhật thành công.`;
export const msg04 = (item) => `Tạo thành công ${item}.`;
export const msg05 = (field) => `${field} không đúng định dạng.`;
export const msg06 = (action) => `Bạn có chắc chắn muốn ${action} không?`;
export const msg07 = (field) => `${field} đã tồn tại trong hệ thống.`;
export const msg08 = (maxLength) => `Vượt quá độ dài tối đa ${maxLength} ký tự.`;
export const MSG12 = 'Phiên đăng nhập của bạn đã hết hạn. Vui lòng đăng nhập lại.';
export const MSG13 = 'Bạn không có quyền thực hiện thao tác này.';
export const msg32 = (min, max) => `Giá phải là số nguyên từ ${min} đến ${max} VND.`;
export const MSG38 = 'Bạn có các thay đổi chưa được lưu. Bạn có muốn loại bỏ những thay đổi này không?';
export const msg39 = (recordType) => `Không tìm thấy ${recordType}.`;
export const MSG50 = 'Ngày bắt đầu không được sau ngày kết thúc.';
export const msg40 = (item) => `${item} đã chọn hiện không còn khả dụng. Vui lòng chọn mục khác.`;
export const MSG52 = 'Đây là dịch vụ khám duy nhất nên không thể ngừng hoạt động.';
export const msg55 = (item) =>
  `${item} vẫn còn bệnh nhân hoặc dịch vụ đang chờ hoặc đang thực hiện nên hiện không thể thay đổi.`;
export const msg73 = (serviceName) =>
  `Nhóm dịch vụ của ${serviceName} chưa có phòng nào đang hoạt động. Vui lòng kích hoạt hoặc tạo phòng trước.`;
export const msg75 = (item) => `${item} vừa được cập nhật. Vui lòng tải lại và thử lại.`;
export const MSG80 = 'Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên.';
export const MSG92 = 'Chưa có dữ liệu để hiển thị.';

export const MAX_PRICE = 100000000;
export const MAX_CODE_LENGTH = 50;
export const MAX_NAME_LENGTH = 255;
export const MIN_NAME_LENGTH = 2;
export const MAX_DESCRIPTION_LENGTH = 500;

export const EMPTY_SERVICE_FORM = {
  code: '',
  name: '',
  type: 'LAB',
  departmentId: '',
  serviceGroupId: '',
  clinicPrice: '',
  insuranceCovered: true,
  insurancePrice: '',
  description: '',
  labParameterIds: [],
};


/** MSG06 before a price update (UC-24 step 6). */
export const PRICE_MSG06 = msg06('cập nhật giá dịch vụ');

const PRICE_ERROR = msg32(1, '100.000.000');

/** True once the Admin has entered or changed any field of the create form. */
export function isServiceFormDirty(form) {
  return Object.entries(EMPTY_SERVICE_FORM).some(([field, initial]) => {
    const value = form[field];
    if (Array.isArray(initial)) return value.length > 0;
    if (typeof initial === 'string') return value.trim() !== initial;
    return value !== initial;
  });
}

function validateName(form, errors) {
  const name = form.name.trim();
  if (!name) errors.name = msg02('Tên dịch vụ');
  // ASSUMPTION: the message list has no "too short" text; a one-character name is reported as a wrong format.
  else if (name.length < MIN_NAME_LENGTH) errors.name = msg05('Tên dịch vụ');
  else if (name.length > MAX_NAME_LENGTH) errors.name = msg08(MAX_NAME_LENGTH);
}

function validateDescription(form, errors) {
  if (form.description.length > MAX_DESCRIPTION_LENGTH) errors.description = msg08(MAX_DESCRIPTION_LENGTH);
}

// BR-78: whole VND from 1 to 100,000,000 (MSG02 when empty, MSG32 otherwise).
function validatePrices(form, errors) {
  const clinicPrice = Number(form.clinicPrice);
  if (form.clinicPrice === '') errors.clinicPrice = msg02('Giá viện phí');
  else if (clinicPrice <= 0 || clinicPrice > MAX_PRICE) errors.clinicPrice = PRICE_ERROR;

  if (form.insuranceCovered) {
    const insurancePrice = Number(form.insurancePrice);
    if (form.insurancePrice === '') errors.insurancePrice = msg02('Giá BHYT');
    else if (insurancePrice <= 0 || insurancePrice > MAX_PRICE) errors.insurancePrice = PRICE_ERROR;
  }
}

// Limits follow CreateMedicalServiceRequest and the services table.
export function validateServiceForm(form) {
  const errors = {};
  const code = form.code.trim();

  if (!code) errors.code = msg02('Mã dịch vụ');
  else if (code.length > MAX_CODE_LENGTH) errors.code = msg08(MAX_CODE_LENGTH);

  validateName(form, errors);
  validateDescription(form, errors);

  // EF-02: a laboratory service needs at least one indicator.
  if (form.type === 'LAB' && form.labParameterIds.length === 0) {
    errors.labParameterIds = msg02('Chỉ số xét nghiệm');
  }

  // The shared examination service has no department or group.
  if (form.type !== 'EXAMINATION') {
    // The department comes from the group, so it is missing only when the group has none (MSG40).
    if (!form.serviceGroupId) errors.serviceGroupId = msg02('Nhóm dịch vụ');
    else if (!form.departmentId) errors.departmentId = msg40('Nhóm dịch vụ');
  }

  validatePrices(form, errors);
  return errors;
}

/** UC-23: only the name and description can change; code, type, and assignment are fixed. */
export function validateServiceInfoForm(form) {
  const errors = {};
  validateName(form, errors);
  validateDescription(form, errors);
  return errors;
}

/** UC-24, with the same "insurance price > 0 when covered" rule as the create form. */
export function validateServicePriceForm(form) {
  const errors = {};
  validatePrices(form, errors);
  return errors;
}

export function serviceToInfoForm(service) {
  return { name: service.name ?? '', description: service.description ?? '' };
}

export function serviceToPriceForm(service) {
  const covered = service.insurancePrice !== null && service.insurancePrice !== undefined;
  return {
    clinicPrice: String(service.clinicPrice ?? ''),
    insuranceCovered: covered,
    insurancePrice: covered ? String(service.insurancePrice) : '',
  };
}

/** Body of PUT /services/{id}. */
export function infoFormToRequest(form, version) {
  return { name: form.name.trim(), description: form.description.trim() || null, version };
}

/** Body of PUT /services/{id}/prices; an uncovered service sends a null insurance price. */
export function priceFormToRequest(form, version) {
  return {
    clinicPrice: Number(form.clinicPrice),
    insurancePrice: form.insuranceCovered ? Number(form.insurancePrice) : null,
    version,
  };
}

/** Body of POST /services; an uncovered service sends a null insurance price. */
export function formToServiceRequest(form) {
  const examination = form.type === 'EXAMINATION';
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    type: form.type,
    serviceGroupId: examination ? null : form.serviceGroupId,
    departmentId: examination ? null : form.departmentId,
    clinicPrice: Number(form.clinicPrice),
    insurancePrice: form.insuranceCovered ? Number(form.insurancePrice) : null,
    description: form.description.trim() || null,
    labParameters: form.type === 'LAB'
      ? form.labParameterIds.map((parameterId, index) => ({ parameterId, displayOrder: index + 1 }))
      : [],
  };
}


// Messages for failures every service request shares: session (MSG12), role (MSG13), system (MSG80).
const COMMON_MESSAGE = {
  UNAUTHORIZED: MSG12,
  FORBIDDEN: MSG13,
};

function isApiError(error) {
  return error instanceof ApiError;
}

function codeOf(error) {
  return isApiError(error) ? error.errorResponse?.code : undefined;
}

/** UC-20 / UC-21 load failures. */
export function serviceErrorMessage(error) {
  return COMMON_MESSAGE[codeOf(error)] || MSG80;
}

const FIELD_LABEL = {
  code: 'Mã dịch vụ',
  name: 'Tên dịch vụ',
  type: 'Loại dịch vụ',
  serviceGroupId: 'Nhóm dịch vụ',
  departmentId: 'Khoa thực hiện',
  clinicPrice: 'Giá viện phí',
  insurancePrice: 'Giá BHYT',
  description: 'Mô tả',
  labParameters: 'Chỉ số xét nghiệm',
};

// SERVICE_ASSIGNMENT_INVALID details.assignment -> form field and message (MSG40: the selection is no longer usable).
const ASSIGNMENT_ERRORS = {
  DEPARTMENT_NOT_FOUND: ['departmentId', msg40('Khoa thực hiện')],
  DEPARTMENT_NOT_ACTIVE_PARACLINICAL: ['departmentId', msg40('Khoa thực hiện')],
  SERVICE_GROUP_NOT_FOUND: ['serviceGroupId', msg40('Nhóm dịch vụ')],
  SERVICE_GROUP_INACTIVE: ['serviceGroupId', msg40('Nhóm dịch vụ')],
  SERVICE_GROUP_TYPE_MISMATCH: ['serviceGroupId', msg40('Nhóm dịch vụ')],
  SERVICE_GROUP_DEPARTMENT_MISMATCH: ['serviceGroupId', msg40('Nhóm dịch vụ')],
  DEPARTMENT_AND_GROUP_REQUIRED: ['serviceGroupId', msg40('Nhóm dịch vụ')],
};

// REQUEST_VALIDATION_FAILED details name the fields the backend rejected (MSG05).
function validationFields(error) {
  const details = error.errorResponse?.details ?? {};
  const fields = {};
  Object.keys(details).forEach((field) => {
    if (FIELD_LABEL[field]) fields[field] = msg05(FIELD_LABEL[field]);
  });
  return fields;
}

/** Field errors and one summary message for a failed create-service request (UC-22). */
export function serviceCreateErrors(error, serviceName = 'dịch vụ') {
  if (!isApiError(error)) return { fields: {}, message: MSG80 };
  const code = codeOf(error);
  const details = error.errorResponse?.details ?? {};
  let fields = {};
  let message = COMMON_MESSAGE[code] || null;

  if (code === 'SERVICE_CODE_ALREADY_EXISTS') {
    fields.code = msg07('Mã dịch vụ'); // MSG07, EF-03
  } else if (code === 'SERVICE_NAME_ALREADY_EXISTS') {
    fields.name = msg07('Tên dịch vụ'); // MSG07, EF-03
  } else if (code === 'SERVICE_TYPE_NOT_CREATABLE') {
    fields.type = msg40('Loại dịch vụ');
  } else if (code === 'SERVICE_GROUP_HAS_NO_ACTIVE_ROOM') {
    message = msg73(serviceName); // MSG73, EF-05
    fields.serviceGroupId = message;
  } else if (code?.startsWith('LAB_PARAMETER') || code === 'LAB_PARAMETERS_NOT_ALLOWED') {
    fields.labParameterIds = msg40('Chỉ số xét nghiệm');
  } else if (code === 'SERVICE_ASSIGNMENT_INVALID' && ASSIGNMENT_ERRORS[details.assignment]) {
    const [field, fieldMessage] = ASSIGNMENT_ERRORS[details.assignment];
    fields[field] = fieldMessage;
  } else if (code === 'REQUEST_VALIDATION_FAILED') {
    fields = validationFields(error);
    if (Object.keys(fields).length === 0) message = MSG80;
  } else if (!message) {
    message = MSG80;
  }

  return { fields, message };
}

/** Field errors and one summary message for a failed UC-23 / UC-24 update. */
export function serviceUpdateErrors(error) {
  if (!isApiError(error)) return { fields: {}, message: MSG80 };
  const code = codeOf(error);
  let fields = {};
  let message = COMMON_MESSAGE[code] || null;

  if (code === 'SERVICE_NAME_ALREADY_EXISTS') {
    fields.name = msg07('Tên dịch vụ'); // MSG07, UC-23 EF-02
  } else if (code === 'CONCURRENT_MODIFICATION') {
    message = msg75('Dịch vụ'); // MSG75, BR-119
  } else if (code === 'SERVICE_NOT_FOUND') {
    message = msg39('dịch vụ'); // MSG39
  } else if (code === 'REQUEST_VALIDATION_FAILED') {
    fields = validationFields(error);
    if (Object.keys(fields).length === 0) message = MSG80;
  } else if (!message) {
    message = MSG80;
  }

  return { fields, message };
}

/**
 * One message for a failed UC-25 status check or change. item names the service in MSG55 (e.g. 'Dịch vụ "X"');
 * serviceName fills MSG73.
 */
export function serviceStatusErrorMessage(error, item = 'Dịch vụ', serviceName = 'dịch vụ') {
  const code = codeOf(error);
  if (COMMON_MESSAGE[code]) return COMMON_MESSAGE[code];
  switch (code) {
    case 'EXAMINATION_SERVICE_NOT_DEACTIVATABLE':
      return MSG52; // EF-01
    case 'SERVICE_HAS_UNFINISHED_ORDERS':
      return msg55(item); // EF-02
    case 'SERVICE_GROUP_HAS_NO_ACTIVE_ROOM':
      return msg73(serviceName); // EF-03
    case 'CONCURRENT_MODIFICATION':
      return msg75('Dịch vụ');
    case 'SERVICE_NOT_FOUND':
      return msg39('dịch vụ');
    default:
      return MSG80; // EF-04
  }
}

const CLINIC_TIME_ZONE = 'Asia/Ho_Chi_Minh';

/** Today in the clinic's time zone as YYYY-MM-DD, the day a revised range takes effect. */
export function clinicToday() {
  return new Date().toLocaleDateString('en-CA', { timeZone: CLINIC_TIME_ZONE });
}

/** True when the range is active and its effective period covers `day` (YYYY-MM-DD). */
export function isCurrentRange(range, day) {
  return range.active && range.effectiveFrom <= day && (!range.effectiveTo || range.effectiveTo >= day);
}

const toText = (value) => (value === null || value === undefined ? '' : String(value).replace('.', ','));

/** The editable values of a range; who it applies to (sex, age) stays as it is. */
export function rangeToRevisionForm(range) {
  return {
    lowerBound: toText(range.lowerBound),
    upperBound: toText(range.upperBound),
    normalValues: (range.normalValues ?? []).join(', '),
    referenceText: range.referenceText ?? '',
    source: range.source ?? '',
  };
}

const parseNumber = (text) => {
  const value = text.trim().replace(',', '.');
  return value === '' || Number.isNaN(Number(value)) ? null : Number(value);
};

const splitValues = (text) => text.split(',').map((value) => value.trim()).filter(Boolean);

// Mirrors LabReferenceRange.validate in the backend, for feedback only.
export function validateRevisionForm(form, referenceType) {
  const errors = {};
  const lower = parseNumber(form.lowerBound);
  const upper = parseNumber(form.upperBound);
  // MSG02 when a bound is empty, MSG05 when it is not a number.
  const boundError = (text, label) => (text.trim() === '' ? msg02(label) : msg05(label));
  if (referenceType === 'RANGE' || referenceType === 'LOWER_LIMIT') {
    if (lower === null) errors.lowerBound = boundError(form.lowerBound, 'Giá trị nhỏ nhất');
  }
  if (referenceType === 'RANGE' || referenceType === 'UPPER_LIMIT') {
    if (upper === null) errors.upperBound = boundError(form.upperBound, 'Giá trị lớn nhất');
  }
  // ASSUMPTION: the message list has no text for bounds in the wrong order (BR-136).
  if (referenceType === 'RANGE' && lower !== null && upper !== null && lower >= upper) {
    errors.upperBound = 'Giá trị lớn nhất phải lớn hơn giá trị nhỏ nhất.';
  }
  if (referenceType === 'QUALITATIVE' && splitValues(form.normalValues).length === 0) {
    errors.normalValues = msg02('Giá trị bình thường');
  }
  if (referenceType === 'TEXT' && !form.referenceText.trim()) {
    errors.referenceText = msg02('Giá trị tham chiếu');
  }
  if (!form.source.trim()) errors.source = msg02('Nguồn tham chiếu');
  else if (form.source.trim().length > 255) errors.source = msg08(255);
  return errors;
}

/**
 * Body of POST .../reference-ranges/{id}/revisions: the old range's type, sex and age with the new values.
 * The backend starts the revision today and ends the old range yesterday.
 */
export function revisionFormToRequest(range, form, today) {
  const type = range.referenceType;
  const usesLower = type === 'RANGE' || type === 'LOWER_LIMIT';
  const usesUpper = type === 'RANGE' || type === 'UPPER_LIMIT';
  return {
    referenceType: type,
    lowerBound: usesLower ? parseNumber(form.lowerBound) : null,
    upperBound: usesUpper ? parseNumber(form.upperBound) : null,
    lowerInclusive: range.lowerInclusive,
    upperInclusive: range.upperInclusive,
    normalValues: type === 'QUALITATIVE' ? splitValues(form.normalValues) : null,
    referenceText: type === 'TEXT' ? form.referenceText.trim() : null,
    sex: range.sex,
    ageMinDays: range.ageMinDays,
    ageMaxDays: range.ageMaxDays,
    effectiveFrom: today,
    effectiveTo: null,
    source: form.source.trim(),
    active: true,
    version: range.version,
  };
}

const CODE_MESSAGE = {
  UNAUTHORIZED: MSG12,
  FORBIDDEN: MSG13,
  CONCURRENT_MODIFICATION: msg75('Khoảng tham chiếu'),
  LAB_REFERENCE_RANGE_NOT_FOUND: msg39('khoảng tham chiếu'),
  LAB_PARAMETER_INVALID: msg39('chỉ số xét nghiệm'),
  REQUEST_VALIDATION_FAILED: msg05('Giá trị tham chiếu'),
};

/** One message for a failed revision; reload tells the page to refresh its list. */
export function revisionError(error) {
  if (!(error instanceof ApiError)) return { message: MSG80, reload: false };
  const code = error.errorResponse?.code;
  if (code === 'LAB_REFERENCE_RANGE_INVALID') {
    // An ended range is no longer a usable choice (MSG40); other rejections are a wrong value (MSG05).
    return error.errorResponse?.details?.referenceRange === 'NOT_CURRENT'
      ? { message: msg40('Khoảng tham chiếu'), reload: true }
      : { message: msg05('Giá trị tham chiếu'), reload: false };
  }
  return {
    message: CODE_MESSAGE[code] || MSG80,
    reload: ['CONCURRENT_MODIFICATION', 'LAB_REFERENCE_RANGE_NOT_FOUND'].includes(code),
  };
}

// MSG02 when a bound is empty, MSG05 when it is not a number.
const boundError = (value, label) => (value === null ? msg02(label) : msg05(label));

const today = () => new Date().toISOString().slice(0, 10);

export function emptyReferenceRangeForm() {
  return {
    referenceType: 'RANGE',
    lowerBound: '',
    upperBound: '',
    lowerInclusive: true,
    upperInclusive: true,
    normalValues: '',
    referenceText: '',
    sex: '',
    ageMinDays: '',
    ageMaxDays: '',
    effectiveFrom: today(),
    effectiveTo: '',
    source: '',
    active: true,
    version: null,
  };
}

export function referenceRangeToForm(range) {
  return {
    referenceType: range.referenceType,
    lowerBound: range.lowerBound ?? '',
    upperBound: range.upperBound ?? '',
    lowerInclusive: range.lowerInclusive,
    upperInclusive: range.upperInclusive,
    normalValues: range.normalValues?.join(', ') ?? '',
    referenceText: range.referenceText ?? '',
    sex: range.sex == null ? '' : String(range.sex),
    ageMinDays: range.ageMinDays ?? '',
    ageMaxDays: range.ageMaxDays ?? '',
    effectiveFrom: range.effectiveFrom,
    effectiveTo: range.effectiveTo ?? '',
    source: range.source,
    active: range.active,
    version: range.version,
  };
}

export function validateReferenceRange(form) {
  const errors = {};
  const lower = form.lowerBound === '' ? null : Number(form.lowerBound);
  const upper = form.upperBound === '' ? null : Number(form.upperBound);
  const minAge = form.ageMinDays === '' ? null : Number(form.ageMinDays);
  const maxAge = form.ageMaxDays === '' ? null : Number(form.ageMaxDays);

  if (!form.source.trim()) errors.source = msg02('Nguồn tham chiếu');
  if (!form.effectiveFrom) errors.effectiveFrom = msg02('Ngày bắt đầu hiệu lực');
  if (form.effectiveTo && form.effectiveFrom && form.effectiveTo < form.effectiveFrom) {
    errors.effectiveTo = MSG50;
  }
  if (minAge !== null && (!Number.isInteger(minAge) || minAge < 0)) {
    errors.ageMinDays = msg05('Tuổi tối thiểu');
  }
  if (maxAge !== null && (!Number.isInteger(maxAge) || maxAge < 0)) {
    errors.ageMaxDays = msg05('Tuổi tối đa');
  }
  if (minAge !== null && maxAge !== null && minAge > maxAge) {
    errors.ageMaxDays = 'Tuổi tối đa phải lớn hơn hoặc bằng tuổi tối thiểu.';
  }

  if (form.referenceType === 'RANGE') {
    if (lower === null || !Number.isFinite(lower)) errors.lowerBound = boundError(lower, 'Cận dưới');
    if (upper === null || !Number.isFinite(upper)) errors.upperBound = boundError(upper, 'Cận trên');
    if (lower !== null && upper !== null && lower >= upper) {
      errors.upperBound = 'Cận trên phải lớn hơn cận dưới.';
    }
  } else if (form.referenceType === 'UPPER_LIMIT') {
    if (upper === null || !Number.isFinite(upper)) errors.upperBound = boundError(upper, 'Giới hạn trên');
  } else if (form.referenceType === 'LOWER_LIMIT') {
    if (lower === null || !Number.isFinite(lower)) errors.lowerBound = boundError(lower, 'Giới hạn dưới');
  } else if (form.referenceType === 'QUALITATIVE') {
    if (!splitNormalValues(form.normalValues).length) errors.normalValues = msg02('Giá trị bình thường');
  } else if (form.referenceType === 'TEXT' && !form.referenceText.trim()) {
    errors.referenceText = msg02('Nội dung tham chiếu');
  }

  return errors;
}

export function referenceRangeToRequest(form) {
  const numeric = (value) => (value === '' ? null : Number(value));
  const type = form.referenceType;
  return {
    referenceType: type,
    lowerBound: type === 'RANGE' || type === 'LOWER_LIMIT' ? numeric(form.lowerBound) : null,
    upperBound: type === 'RANGE' || type === 'UPPER_LIMIT' ? numeric(form.upperBound) : null,
    lowerInclusive: Boolean(form.lowerInclusive),
    upperInclusive: Boolean(form.upperInclusive),
    normalValues: type === 'QUALITATIVE' ? splitNormalValues(form.normalValues) : null,
    referenceText: type === 'TEXT' ? form.referenceText.trim() : null,
    sex: form.sex === '' ? null : Number(form.sex),
    ageMinDays: numeric(form.ageMinDays),
    ageMaxDays: numeric(form.ageMaxDays),
    effectiveFrom: form.effectiveFrom,
    effectiveTo: form.effectiveTo || null,
    source: form.source.trim(),
    active: Boolean(form.active),
    version: form.version,
  };
}

function splitNormalValues(value) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}
