import { ApiError } from '../../apis/apiError';

// Message texts follow the SRS message list (MSG12, MSG17, MSG20, MSG22, MSG56, MSG80).
export const MSG12 = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
export const MSG17 = 'Thẻ BHYT không hợp lệ hoặc đã hết hạn. Lượt khám sẽ được đăng ký dạng Dịch vụ.';
export const MSG20 = 'Không thể kết nối với cổng BHYT. Vui lòng thử lại hoặc đăng ký lượt khám theo hình thức dịch vụ.';
export const MSG80 = 'Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên.';
// MSG102: no examination room can receive patients now (UC-40 step 8, UC-42 EF-01).
export const MSG102 = 'Không có phòng khám nào đang hoạt động có thể tiếp nhận bệnh nhân. Vui lòng báo quản trị viên.';

/**
 * MSG21: registration confirmed. A Dịch vụ visit that still has to pay has no queue number yet (I1-D48), so the
 * message says when it is issued instead.
 */
export function msg21(visit) {
  return visit.queueNumber != null
    ? `Đã đăng ký lượt khám ${visit.sovaovien}. Số thứ tự: ${visit.queueNumber}.`
    : `Đã đăng ký lượt khám ${visit.sovaovien}. Số thứ tự được cấp sau khi thanh toán phí khám.`;
}

/** MSG22: the patient already has an unfinished visit (UC-40 EF-01). */
export function msg22(visit) {
  return `Bệnh nhân này đã có lượt khám ${visit.sovaovien} đang hoạt động.`;
}

// MSG53: the selected room cannot receive patients (inactive, or no doctor on duty; BR-96).
export function msg56(roomName) {
  return `${roomName ?? 'Phòng khám'} đã ngừng hoạt động hoặc không có bác sĩ làm việc trong ngày nên không thể tiếp nhận bệnh nhân.`;
}

function codeOf(error) {
  return error instanceof ApiError ? error.errorResponse?.code : undefined;
}

function isNetworkError(error) {
  return error instanceof ApiError && !error.errorResponse && error.status === undefined;
}

// ASSUMPTION: error codes; the backend currently answers these cases without a stable code.
const ACTIVE_VISIT_CODES = ['ACTIVE_VISIT_EXISTS'];
const ROOM_CODES = ['ROOM_NOT_AVAILABLE', 'ROOM_NOT_ACTIVE', 'ROOM_HAS_NO_DOCTOR'];
const INSURANCE_CODES = ['INSURANCE_CARD_INVALID'];
// BR-124: the linked follow-up appointment is out of its validity period or no longer scheduled.
const APPOINTMENT_CODES = ['FOLLOW_UP_APPOINTMENT_NOT_USABLE', 'FOLLOW_UP_APPOINTMENT_NOT_SCHEDULED'];

/**
 * Classifies a failed POST /visits:
 * kind is 'activeVisit' (EF-01), 'room' (EF-03), 'insurance' (UC-74 EF-02 at step 9), 'appointment' (BR-124),
 * 'session' or 'system' (EF-04).
 * Any other failure, a lost connection included, is MSG80 on the confirmation (EF-04).
 */
export function visitCreateError(error) {
  const code = codeOf(error);
  if (ACTIVE_VISIT_CODES.includes(code)) return { kind: 'activeVisit' };
  if (ROOM_CODES.includes(code)) return { kind: 'room' };
  if (INSURANCE_CODES.includes(code)) return { kind: 'insurance', message: MSG17 };
  if (APPOINTMENT_CODES.includes(code)) return { kind: 'appointment' };
  if (code === 'UNAUTHORIZED' || error?.status === 401) return { kind: 'session', message: MSG12 };
  return { kind: 'system', message: MSG80 };
}

// ASSUMPTION: card-not-valid codes of the proposed verification endpoint.
const INVALID_CARD_CODES = ['INSURANCE_CARD_NOT_FOUND', 'INSURANCE_CARD_INVALID', 'INSURANCE_CARD_EXPIRED'];

/** Classifies a non-timeout failure from POST /insurance/verifications. */
export function insuranceErrorKind(error) {
  if (codeOf(error) === 'INSURANCE_PATIENT_MISMATCH') return 'mismatch';
  return INVALID_CARD_CODES.includes(codeOf(error)) ? 'invalid' : 'system';
}

/** EF-04: MSG12 when the session has expired (the app then shows the Login screen); MSG80 otherwise. */
export function loadErrorMessage(error) {
  if (error?.status === 401) return MSG12;
  return MSG80;
}

// UC-41: reasons the examination ticket cannot be assembled (VisitServiceImpl.toTicketResponse).
const TICKET_CODE_MESSAGES = {
  CLINIC_FACILITY_NOT_CONFIGURED: 'Chưa cấu hình thông tin cơ sở khám bệnh. Vui lòng liên hệ quản trị viên.',
  PATIENT_NOT_FOUND: 'Không tìm thấy hồ sơ bệnh nhân của lượt khám.',
  ROOM_NOT_AVAILABLE: 'Không tìm thấy phòng khám của lượt khám.',
  NOT_FOUND: 'Không tìm thấy lượt khám hoặc phiếu thu phí khám.',
  FORBIDDEN: 'Bạn không có quyền xem phiếu khám.',
  PAYMENT_NOT_PAID: 'Chỉ in được phiếu số thứ tự sau khi đã thanh toán phí khám.',
};

/** Message for a failed ticket load; an unknown failure names its error code so it can be reported. */
export function ticketErrorMessage(error) {
  const code = codeOf(error);
  if (TICKET_CODE_MESSAGES[code]) return TICKET_CODE_MESSAGES[code];
  if (error?.status === 401) return MSG12;
  if (isNetworkError(error)) return MSG80;
  const reference = code ?? (error?.status ? `HTTP ${error.status}` : error?.name);
  return reference ? `${MSG80} (Mã lỗi: ${reference})` : MSG80;
}

// UC-40 Register Examination: form state, client checks, and the POST /visits body.
// Client checks mirror CreateVisitRequest for feedback only; the backend decides.

export const CARD_NUMBER_LENGTH = 15;

export const EMPTY_VISIT_FORM = {
  isPriority: false,
  priorityReason: '',
  visitType: '',
  cardNumber: '',
  reason: '',
  referralSource: 'TU_DEN',
  roomId: '',
  // Set when the receptionist attaches a follow-up appointment (AF-04).
  followUpAppointmentId: null,
  followUpAppointmentVersion: null,
};

// No insurance check has run for the current card number.
export const NO_INSURANCE_CHECK = { cardNumber: '', status: null, card: null };

const CLINIC_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const DAY_MS = 24 * 60 * 60 * 1000;

/** Today in the clinic time zone as YYYY-MM-DD. */
export function clinicToday() {
  return new Date().toLocaleDateString('en-CA', { timeZone: CLINIC_TIME_ZONE });
}

/** Whole days from `from` to `to`, both YYYY-MM-DD. */
export function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/** BR-124: the appointment's validity period (`validUntil`, from the backend) ended before `today`. */
export function isAppointmentExpired(appointment, today) {
  return Boolean(appointment?.validUntil) && daysBetween(appointment.validUntil, today) > 0;
}

/** BR-124 (UC-40 AF-05): the appointment can be linked today, from its date to the end of its validity period. */
export function isAppointmentUsable(appointment, today) {
  return Boolean(appointment) && daysBetween(appointment.appointmentDate, today) >= 0
    && !isAppointmentExpired(appointment, today);
}

/** BR-50: a 10-digit social-insurance number or a 15-character legacy card number. */
export function isCardNumberFormatValid(cardNumber) {
  return /^(?:\d{10}|[A-Z]{2}\d{13})$/.test(cardNumber);
}

export const coverageRateOf = (card) => typeof card?.coverageRate === 'number' ? card.coverageRate : null;

/** The current code has a successful portal verification. */
export function isInsuranceSettled(form, insurance) {
  return insurance.cardNumber === form.cardNumber && insurance.status === 'VALID';
}

/** MSG02: a required field is empty (UC-40 EF-02). */
const msg02 = (fieldName) => `${fieldName} là bắt buộc.`;

export function validateVisitForm(form, insurance) {
  const errors = {};

  if (form.isPriority && !form.priorityReason) errors.priorityReason = msg02('Lý do ưu tiên');

  if (!form.visitType) errors.visitType = msg02('Loại lượt khám');
  else if (form.visitType === 'BHYT') {
    if (!form.cardNumber) errors.cardNumber = msg02('Số thẻ BHYT');
    else if (!isCardNumberFormatValid(form.cardNumber)) errors.cardNumber = 'Số thẻ BHYT không đúng định dạng.';
    else if (!isInsuranceSettled(form, insurance)) errors.cardNumber = 'Vui lòng xác minh thẻ BHYT.';
  }

  const reason = form.reason.trim();
  // No length limit: visits.lydovaovien is TEXT.
  if (!reason) errors.reason = msg02('Lý do khám');

  if (!form.roomId) errors.roomId = msg02('Phòng khám');

  return errors;
}

/** A follow-up visit comes on the clinic's own appointment, so its referral source is always "Tự đến". */
export function referralSourceOf(form) {
  return form.followUpAppointmentId ? 'TU_DEN' : form.referralSource;
}

/** Body of POST /visits (CreateVisitRequest). */
export function formToVisitRequest(form, patientId, insurance) {
  const insured = form.visitType === 'BHYT';
  return {
    patientId,
    roomId: form.roomId,
    doituongbnLoai: form.visitType,
    mabhyt: insured ? form.cardNumber : null,
    lydovaovien: form.reason.trim(),
    lydotiepnhan: form.followUpAppointmentId ? 'FOLLOW_UP' : 'EXAMINATION',
    noigioithieuLoai: referralSourceOf(form),
    // BR-129: the Doctor enters the referring facility's diagnosis during the examination.
    chandoancuanoigioithieu: null,
    isPriority: form.isPriority,
    priorityReason: form.isPriority ? form.priorityReason : null,
    followUpAppointmentId: form.followUpAppointmentId,
    followUpAppointmentVersion: form.followUpAppointmentVersion,
  };
}
