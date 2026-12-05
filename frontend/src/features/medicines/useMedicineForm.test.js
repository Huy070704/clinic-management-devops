import { describe, expect, it } from 'vitest';
import { EMPTY_MEDICINE_FORM, formToCreateRequest, formToUpdateRequest, validateMedicineForm, medicineLoadErrorMessage, medicineSaveErrors, medicineStatusErrorMessage } from './useMedicineForm';
import { ApiError } from '../../apis/apiError';

const valid = {
  code: 'T-0001',
  registrationNumber: ' 840100205826 ',
  insuranceCode: '',
  name: 'EU-Para 500mg',
  activeIngredient: 'Paracetamol',
  strength: '500mg',
  route: 'Uống',
  unit: 'Viên',
  controlGroup: 'THUONG',
};

describe('medicine form (UC-82, UC-83)', () => {
  it('requires the BR-79 fields with MSG02 and leaves the insurance code optional', () => {
    const errors = validateMedicineForm(EMPTY_MEDICINE_FORM);

    expect(errors.code).toBe('Mã thuốc là bắt buộc.');
    expect(errors.route).toBe('Đường dùng là bắt buộc.');
    expect(errors.controlGroup).toBe('Nhóm kiểm soát là bắt buộc.');
    expect(errors.insuranceCode).toBeUndefined();
    expect(validateMedicineForm(valid)).toEqual({});
  });

  it('checks the code format, the minimum lengths and the maximum lengths', () => {
    expect(validateMedicineForm({ ...valid, code: 'T 01' }).code).toBe('Mã thuốc không đúng định dạng.');
    // BR-79: chu thuong khong hop le
    expect(validateMedicineForm({ ...valid, code: 't-0001' }).code).toBe('Mã thuốc không đúng định dạng.');
    expect(validateMedicineForm({ ...valid, name: 'A' }).name).toBe('Tên thuốc không đúng định dạng.');
    expect(validateMedicineForm({ ...valid, registrationNumber: '1'.repeat(21) }).registrationNumber)
      .toBe('Vượt quá độ dài tối đa 20 ký tự.');
  });

  it('skips the code when editing, since it cannot change', () => {
    expect(validateMedicineForm({ ...valid, code: '' }, { editing: true })).toEqual({});
  });

  it('builds trimmed requests with an upper-case code and the loaded version', () => {
    expect(formToCreateRequest(valid)).toEqual({
      code: 'T-0001', registrationNumber: '840100205826', insuranceCode: null, name: 'EU-Para 500mg',
      activeIngredient: 'Paracetamol', strength: '500mg', route: 'Uống', unit: 'Viên', controlGroup: 'THUONG',
    });
    expect(formToUpdateRequest({ ...valid, insuranceCode: ' 40.17 ' }, 3)).toEqual(expect.objectContaining({
      insuranceCode: '40.17', version: 3,
    }));
    expect(formToUpdateRequest(valid, 3)).not.toHaveProperty('code');
  });
});

const apiError = (status, code, details) =>
  new ApiError('backend message', { status, errorResponse: { code, message: 'raw', details } });

describe('medicine errors', () => {
  it('shows MSG07 on the duplicated field', () => {
    expect(medicineSaveErrors(apiError(409, 'MEDICINE_CODE_ALREADY_EXISTS')).fields)
      .toEqual({ code: 'Mã thuốc đã tồn tại trong hệ thống.' });
    expect(medicineSaveErrors(apiError(409, 'MEDICINE_REGISTRATION_NUMBER_ALREADY_EXISTS')).fields)
      .toEqual({ registrationNumber: 'Số đăng ký đã tồn tại trong hệ thống.' });
  });

  it('maps a route outside the list to MSG40 and other rejected fields to MSG05', () => {
    expect(medicineSaveErrors(apiError(400, 'REQUEST_VALIDATION_FAILED', { route: 'NOT_IN_ROUTE_LIST', name: 'x' })).fields)
      .toEqual({
        route: 'Đường dùng đã chọn hiện không còn khả dụng. Vui lòng chọn mục khác.',
        name: 'Tên thuốc không đúng định dạng.',
      });
  });

  it('never shows the raw backend message', () => {
    expect(medicineSaveErrors(apiError(409, 'CONCURRENT_MODIFICATION')).message)
      .toBe('Thuốc vừa được cập nhật. Vui lòng tải lại và thử lại.');
    expect(medicineSaveErrors(new Error('network')).message)
      .toBe('Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên.');
    expect(medicineLoadErrorMessage(apiError(403, 'FORBIDDEN'))).toBe('Bạn không có quyền thực hiện thao tác này.');
    expect(medicineStatusErrorMessage(apiError(404, 'MEDICINE_NOT_FOUND'))).toBe('Không tìm thấy thuốc.');
  });
});
