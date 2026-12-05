import { describe, expect, it } from 'vitest';
import { EMPTY_SERVICE_FORM, formToServiceRequest, validateServiceForm, validateServiceInfoForm, serviceCreateErrors, serviceErrorMessage, serviceStatusErrorMessage, serviceUpdateErrors, isCurrentRange, revisionFormToRequest, validateRevisionForm, referenceRangeToRequest, validateReferenceRange } from './useServiceForm';
import { ApiError } from '../../apis/apiError';

const validLabForm = (overrides = {}) => ({
  ...EMPTY_SERVICE_FORM,
  code: 'XN-01',
  name: 'Xét nghiệm máu',
  departmentId: 'department-1',
  serviceGroupId: 'group-1',
  clinicPrice: '120000',
  insuranceCovered: false,
  labParameterIds: ['parameter-2', 'parameter-1'],
  ...overrides,
});

describe('serviceForm (UC-22)', () => {
  it('requires at least one parameter for a laboratory service', () => {
    const errors = validateServiceForm(validLabForm({ labParameterIds: [] }));

    expect(errors.labParameterIds).toBeTruthy();
  });

  it('sends laboratory parameters in the selected display order', () => {
    const request = formToServiceRequest(validLabForm());

    expect(request.labParameters).toEqual([
      { parameterId: 'parameter-2', displayOrder: 1 },
      { parameterId: 'parameter-1', displayOrder: 2 },
    ]);
    expect(request.insurancePrice).toBeNull();
  });

  it('does not send parameters for a non-laboratory service', () => {
    const request = formToServiceRequest(validLabForm({ type: 'IMAGING' }));

    expect(request.labParameters).toEqual([]);
  });
});

describe('serviceForm (UC-23)', () => {
  it('validates the editable name and description limits', () => {
    expect(validateServiceInfoForm({ name: 'A', description: 'x'.repeat(501) }))
      .toMatchObject({ name: expect.any(String), description: expect.any(String) });
  });
});

const apiError = (status, code, details) =>
  new ApiError(code, { status, errorResponse: { code, message: code, details } });

describe('serviceCreateErrors (UC-22)', () => {
  it('shows a duplicate service code or name under its field (EF-03, MSG07)', () => {
    expect(serviceCreateErrors(apiError(409, 'SERVICE_CODE_ALREADY_EXISTS')).fields)
      .toEqual({ code: 'Mã dịch vụ đã tồn tại trong hệ thống.' });
    expect(serviceCreateErrors(apiError(409, 'SERVICE_NAME_ALREADY_EXISTS')).fields)
      .toEqual({ name: 'Tên dịch vụ đã tồn tại trong hệ thống.' });
  });

  it('names the service whose group has no active room (EF-05, MSG73)', () => {
    const result = serviceCreateErrors(apiError(409, 'SERVICE_GROUP_HAS_NO_ACTIVE_ROOM'), 'Siêu âm tuyến giáp');

    expect(result.message).toBe(
      'Nhóm dịch vụ của Siêu âm tuyến giáp chưa có phòng nào đang hoạt động. Vui lòng kích hoạt hoặc tạo phòng trước.',
    );
  });

  it('reports a rejected field as a wrong format (MSG05) and anything else as MSG80', () => {
    expect(serviceCreateErrors(apiError(400, 'REQUEST_VALIDATION_FAILED', { clinicPrice: 'x' })).fields)
      .toEqual({ clinicPrice: 'Giá viện phí không đúng định dạng.' });
    expect(serviceCreateErrors(apiError(500, 'INTERNAL_SERVER_ERROR')).message)
      .toBe('Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên.');
  });
});

describe('shared messages', () => {
  it('uses MSG12 for an expired session and MSG13 for a missing permission', () => {
    expect(serviceErrorMessage(apiError(401, 'UNAUTHORIZED')))
      .toBe('Phiên đăng nhập của bạn đã hết hạn. Vui lòng đăng nhập lại.');
    expect(serviceErrorMessage(apiError(403, 'FORBIDDEN'))).toBe('Bạn không có quyền thực hiện thao tác này.');
  });

  it('uses MSG75 when the service was changed by someone else (BR-119)', () => {
    expect(serviceUpdateErrors(apiError(409, 'CONCURRENT_MODIFICATION')).message)
      .toBe('Dịch vụ vừa được cập nhật. Vui lòng tải lại và thử lại.');
  });
});

describe('serviceStatusErrorMessage (UC-25)', () => {
  it('refuses to deactivate the examination service (MSG52)', () => {
    expect(serviceStatusErrorMessage(apiError(409, 'EXAMINATION_SERVICE_NOT_DEACTIVATABLE')))
      .toBe('Đây là dịch vụ khám duy nhất nên không thể ngừng hoạt động.');
  });

  it('names the service whose unfinished orders block the deactivation (MSG55)', () => {
    const error = apiError(409, 'SERVICE_HAS_UNFINISHED_ORDERS', { unfinishedOrderCount: '3' });

    expect(serviceStatusErrorMessage(error, 'Dịch vụ "Siêu âm ổ bụng"')).toBe(
      'Dịch vụ "Siêu âm ổ bụng" vẫn còn bệnh nhân hoặc dịch vụ đang chờ hoặc đang thực hiện nên hiện không thể thay đổi.',
    );
  });

  it('names the service whose group has no active room on activation (MSG73)', () => {
    expect(serviceStatusErrorMessage(apiError(409, 'SERVICE_GROUP_HAS_NO_ACTIVE_ROOM'), 'Dịch vụ "X"', 'Chụp CT'))
      .toBe('Nhóm dịch vụ của Chụp CT chưa có phòng nào đang hoạt động. Vui lòng kích hoạt hoặc tạo phòng trước.');
  });
});

const femaleGlucose = {
  id: 'r1',
  referenceType: 'RANGE',
  lowerBound: 5,
  upperBound: 6,
  lowerInclusive: true,
  upperInclusive: true,
  normalValues: [],
  referenceText: null,
  sex: 2,
  ageMinDays: 6570,
  ageMaxDays: null,
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  source: 'Quy trình xét nghiệm 2026',
  active: true,
  version: 4,
};

describe('isCurrentRange', () => {
  it('covers ranges in force today and excludes ended or switched-off ones', () => {
    expect(isCurrentRange(femaleGlucose, '2026-11-04')).toBe(true);
    expect(isCurrentRange({ ...femaleGlucose, effectiveTo: '2026-11-03' }, '2026-11-04')).toBe(false);
    expect(isCurrentRange({ ...femaleGlucose, effectiveFrom: '2026-11-05' }, '2026-11-04')).toBe(false);
    expect(isCurrentRange({ ...femaleGlucose, active: false }, '2026-11-04')).toBe(false);
  });
});

describe('revisionFormToRequest', () => {
  it('keeps who the range applies to and sends the new values from today', () => {
    const request = revisionFormToRequest(
      femaleGlucose,
      { lowerBound: '6', upperBound: '7,5', normalValues: '', referenceText: '', source: ' Quy trình 2027 ' },
      '2026-11-04',
    );

    expect(request).toMatchObject({
      referenceType: 'RANGE',
      lowerBound: 6,
      upperBound: 7.5,
      sex: 2,
      ageMinDays: 6570,
      ageMaxDays: null,
      effectiveFrom: '2026-11-04',
      effectiveTo: null,
      source: 'Quy trình 2027',
      active: true,
      version: 4,
    });
  });
});

describe('validateRevisionForm', () => {
  it('requires a lower bound below the upper bound for a numeric range', () => {
    const errors = validateRevisionForm(
      { lowerBound: '7', upperBound: '6', normalValues: '', referenceText: '', source: 'x' },
      'RANGE',
    );

    expect(errors.upperBound).toBe('Giá trị lớn nhất phải lớn hơn giá trị nhỏ nhất.');
  });

  it('requires a source and at least one normal value for a qualitative range', () => {
    const errors = validateRevisionForm(
      { lowerBound: '', upperBound: '', normalValues: ' , ', referenceText: '', source: '' },
      'QUALITATIVE',
    );

    expect(errors).toEqual({
      normalValues: 'Giá trị bình thường là bắt buộc.',
      source: 'Nguồn tham chiếu là bắt buộc.',
    });
  });
});

const validRange = {
  referenceType: 'RANGE', lowerBound: '4', upperBound: '10',
  lowerInclusive: true, upperInclusive: true, normalValues: '', referenceText: '',
  sex: '', ageMinDays: '', ageMaxDays: '', effectiveFrom: '2026-01-01',
  effectiveTo: '', source: 'Bộ Y tế', active: true, version: null,
};

describe('labReferenceRangeForm', () => {
  it('validates numeric boundaries and dates', () => {
    expect(validateReferenceRange(validRange)).toEqual({});
    expect(validateReferenceRange({ ...validRange, upperBound: '3' })).toMatchObject({
      upperBound: expect.any(String),
    });
    expect(validateReferenceRange({ ...validRange, effectiveTo: '2025-12-31' })).toMatchObject({
      effectiveTo: expect.any(String),
    });
  });

  it('builds a qualitative request and removes fields for other shapes', () => {
    expect(referenceRangeToRequest({
      ...validRange,
      referenceType: 'QUALITATIVE',
      normalValues: 'Âm tính, Không phát hiện',
      sex: '2',
    })).toMatchObject({
      referenceType: 'QUALITATIVE',
      lowerBound: null,
      upperBound: null,
      normalValues: ['Âm tính', 'Không phát hiện'],
      sex: 2,
    });
  });
});
