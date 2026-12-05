import { describe, expect, it } from 'vitest';
import { MOCK_RESULT_ORDERS } from './technicianData';
import { MAX_FILES, checkFiles, formForSave, formatReference, interpret, parseNumber, qualitativeOptions, resultToForm, RECEIVED_BEFORE_ORDER, RECEIVED_IN_FUTURE, receivedAtError, resultErrorMessage, resultFieldErrors, templateFor, validateResult, composeDescription, normalSections } from './useResultForm';

const glucose = { code: 'GLU', valueType: 'NUMERIC', ref: { type: 'RANGE', low: 3.9, high: 6.4 } };
const ldl = { code: 'LDL', valueType: 'NUMERIC', ref: { type: 'UPPER', high: 3.9 } };
const hdl = { code: 'HDL', valueType: 'NUMERIC', ref: { type: 'LOWER', low: 0.9 } };
const protein = { code: 'U_PRO', valueType: 'QUALITATIVE', ref: { type: 'QUALITATIVE', normal: ['NEGATIVE'] } };

const order = (id) => MOCK_RESULT_ORDERS.find((item) => item.id === id);

describe('resultForm', () => {
  it('parses decimal commas and rejects text', () => {
    expect(parseNumber('6,2')).toBe(6.2);
    expect(parseNumber('abc')).toBeNull();
  });

  it('interprets values against each reference type', () => {
    expect(interpret(glucose, '11.4')).toBe('HIGH');
    expect(interpret(glucose, '3.5')).toBe('LOW');
    expect(interpret(glucose, '5')).toBe('NORMAL');
    expect(interpret(ldl, '6.4')).toBe('HIGH');
    expect(interpret(hdl, '1.8')).toBe('NORMAL');
    expect(interpret(hdl, '0.5')).toBe('LOW');
    expect(interpret(protein, 'POSITIVE')).toBe('ABNORMAL');
    expect(interpret(glucose, '')).toBeNull();
  });

  it('formats references like the printed slip', () => {
    expect(formatReference(glucose.ref)).toBe('3.9 – 6.4');
    expect(formatReference(ldl.ref)).toBe('< 3.9');
    expect(formatReference(hdl.ref)).toBe('> 0.9');
    expect(formatReference(protein.ref)).toBe('Âm tính');
  });

  it('requires the sample time, every lab value, numbers for numeric ones, and a conclusion', () => {
    const lab = order('cls-002');
    const errors = validateResult(lab, { ...resultToForm(lab), receivedAt: '', values: { GLU: 'x' } });
    expect(errors).toEqual({
      receivedAt: 'Vui lòng nhập thời gian nhận mẫu.',
      'value:GLU': 'Phải là số',
      conclusion: 'Vui lòng nhập kết luận.',
    });
    expect(validateResult(lab, {
      ...resultToForm(lab), receivedAt: '2026-11-30T08:00', values: { GLU: '5,1' }, conclusion: 'Bình thường',
    })).toEqual({});
  });

  it('uses one free-text description for an endoscopy and keeps the sites of an old draft', () => {
    const endoscopy = order('cls-005');
    const form = resultToForm(endoscopy);
    expect(form.sections).toBeUndefined();
    expect(form.description).toContain('Thực quản: Có vết trợt');
    // vi tri khong soi (de trong) khong con bi bao loi
    expect(validateResult(endoscopy, form)).not.toHaveProperty('section:tamVi');
    expect(validateResult(endoscopy, { ...form, description: ' ' })).toHaveProperty('description');
    expect(formForSave(endoscopy, form).description).toBe(form.description);
  });

  it('refuses a sample received in the future, like the backend', () => {
    const lab = order('cls-002');
    const now = new Date('2026-11-30T10:00:00');
    const form = { ...resultToForm(lab), values: { GLU: '5' }, conclusion: 'Bình thường' };
    expect(receivedAtError({ receivedAt: '2026-11-30T10:01' }, now)).toBe(RECEIVED_IN_FUTURE);
    expect(receivedAtError({ receivedAt: '2026-11-30T10:00' }, now)).toBe('');
    expect(receivedAtError({ receivedAt: '' }, now)).toBe('');
    expect(validateResult(lab, { ...form, receivedAt: '2026-12-01T08:00' }, now))
      .toHaveProperty('receivedAt', RECEIVED_IN_FUTURE);
    expect(validateResult(lab, { ...form, receivedAt: '2026-11-30T08:00' }, now)).toEqual({});
  });

  it('refuses a sample received before the order, compared by the minute (BR-104)', () => {
    const now = new Date('2026-11-30T10:00:00');
    const orderedAt = new Date('2026-11-30T09:00:40').toISOString();
    expect(receivedAtError({ receivedAt: '2026-11-30T08:59' }, now, orderedAt)).toBe(RECEIVED_BEFORE_ORDER);
    // cung phut voi luc chi dinh thi hop le (o nhap chi co den phut)
    expect(receivedAtError({ receivedAt: '2026-11-30T09:00' }, now, orderedAt)).toBe('');
    expect(receivedAtError({ receivedAt: '2026-11-30T09:30' }, now, null)).toBe('');
  });

  it('lists the field errors the backend returns, even for a field the form does not show', () => {
    const error = {
      code: 'REQUEST_VALIDATION_FAILED',
      errorResponse: { details: { description: 'Vui lòng nhập mô tả kết quả', 'section:huyetAp': 'Bắt buộc' } },
    };
    expect(resultFieldErrors(error)).toEqual({ description: 'Vui lòng nhập mô tả kết quả', 'section:huyetAp': 'Bắt buộc' });
    expect(resultErrorMessage(error)).toBe('Vui lòng sửa các ô được đánh dấu. Vui lòng nhập mô tả kết quả; Bắt buộc.');
    expect(resultFieldErrors({ code: 'NOT_FOUND' })).toEqual({});
  });

  it('requires a free-text description for X-ray', () => {
    const xray = order('cls-008');
    expect(validateResult(xray, { ...resultToForm(xray), description: ' ' })).toHaveProperty('description');
  });

  it('fills the normal ECG text into the one result box, blood pressure then the analysis', () => {
    const ecg = order('cls-007');
    const text = composeDescription(ecg, { ...normalSections(ecg), huyetAp: '120/70' });
    expect(templateFor(ecg).description).toContain('- PHÂN TÍCH KẾT QUẢ');
    expect(text.split('\n').slice(0, 3)).toEqual(['- HA: 120/70 mmHg', '- PHÂN TÍCH KẾT QUẢ', '- Chuyển đạo mẫu: DII']);
  });

  it('rejects wrong types, large files and more than 10 files', () => {
    const files = [
      { name: 'a.jpg', type: 'image/jpeg', size: 1000 },
      { name: 'b.docx', type: 'application/msword', size: 1000 },
      { name: 'c.png', type: 'image/png', size: 21 * 1024 * 1024 },
    ];
    const result = checkFiles(files, 0);
    expect(result.accepted.map((file) => file.name)).toEqual(['a.jpg']);
    expect(result.errors).toHaveLength(2);
    expect(checkFiles([files[0]], MAX_FILES).accepted).toEqual([]);
  });

  // The API returns null for every blank field of a draft (here: saved before anything was typed).
  const blankDraft = {
    status: 'DRAFT', savedAt: '2026-11-12T09:31:35Z', submittedAt: null, receivedAt: null, values: {},
    interpretations: {}, conclusion: null, technique: null, description: null, sections: null,
    readingDoctor: null, instrumentId: null, instrumentName: null, files: [],
  };

  it('opens a lab draft saved without a conclusion instead of crashing', () => {
    const lab = { ...order('cls-002'), result: blankDraft };
    const form = resultToForm(lab);

    expect(form.conclusion).toBe('');
    expect(form.instrumentId).toBe('');
    expect(Object.values(form.values).every((value) => value === '')).toBe(true);
    expect(validateResult(lab, form)).toHaveProperty('conclusion');
  });

  it('opens a descriptive draft whose fields are all null', () => {
    const xray = { ...order('cls-008'), result: blankDraft };
    const form = resultToForm(xray);

    expect(form).toMatchObject({ conclusion: '', description: '', technique: '' });
    expect(() => validateResult(xray, form)).not.toThrow();
  });
});

describe('anh ket qua: chi noi soi, sieu am co anh (bat buoc); phieu khac khong co anh', () => {
  const filled = (id, extra) => ({ ...resultToForm(order(id)), description: 'Mô tả', conclusion: 'Bình thường', ...extra });
  const image = { id: 'img-1', name: 'a.png', type: 'image/png', size: 10, url: 'https://x/a.png', caption: '' };

  it('never asks a lab result for an image', () => {
    const lab = order('cls-002');
    const errors = validateResult(lab, { ...resultToForm(lab), values: { GLU: '5' }, conclusion: 'Bình thường' });
    expect(errors).not.toHaveProperty('files');
    expect(errors).not.toHaveProperty('imageLink');
  });

  it('requires at least one image for endoscopy and ultrasound, the slips that print images', () => {
    expect(validateResult(order('cls-004'), filled('cls-004', { files: [] })))
      .toHaveProperty('files', 'Vui lòng tải lên ít nhất 1 ảnh kết quả.');
    expect(validateResult(order('cls-005'), filled('cls-005', { files: [] }))).toHaveProperty('files');
    expect(validateResult(order('cls-004'), filled('cls-004', { files: [image] }))).not.toHaveProperty('files');
  });

  it('never asks X-ray, CT, MRI or ECG for an image or a PACS link', () => {
    ['cls-008', 'cls-007'].forEach((id) => {
      const errors = validateResult(order(id), filled(id, { files: [] }));
      expect(errors).not.toHaveProperty('files');
      expect(errors).not.toHaveProperty('imageLink');
    });
    ['cls-006', 'cls-009'].forEach((id) => {
      expect(validateResult(order(id), filled(id, { technique: 'T1, T2', files: [] }))).not.toHaveProperty('files');
    });
  });

  it('requires the technique for CT and MRI, like the backend', () => {
    expect(validateResult(order('cls-009'), filled('cls-009', { technique: '', files: [image] })))
      .toHaveProperty('technique', 'Vui lòng nhập kỹ thuật.');
    expect(validateResult(order('cls-008'), filled('cls-008', { technique: '', files: [image] })))
      .not.toHaveProperty('technique');
  });
});

describe('chi so xet nghiem khong bat buoc', () => {
  it('lets an optional parameter stay empty, like the backend', () => {
    const lab = order('cls-002');
    const optional = { ...lab, parameters: lab.parameters.map((parameter, index) => ({ ...parameter, required: index !== 0 })) };
    const values = Object.fromEntries(optional.parameters.slice(1).map((parameter) => [parameter.code, '5']));
    const errors = validateResult(optional, { ...resultToForm(optional), values, conclusion: 'Bình thường' });
    expect(errors).not.toHaveProperty(`value:${optional.parameters[0].code}`);
    expect(validateResult(lab, { ...resultToForm(lab), values: {}, conclusion: 'x' }))
      .toHaveProperty(`value:${lab.parameters[0].code}`, 'Bắt buộc');
  });
});

describe('qualitative options (UC-67)', () => {
  const color = {
    code: 'U_COLOR', name: 'Màu sắc nước tiểu', valueType: 'QUALITATIVE', required: true,
    allowedValues: ['PALE_YELLOW', 'YELLOW', 'RED'],
    ref: { type: 'QUALITATIVE', normal: ['PALE_YELLOW', 'YELLOW'] },
  };

  it('offers the allowed values of the parameter with Vietnamese labels', () => {
    expect(qualitativeOptions(color)).toEqual([
      { value: 'PALE_YELLOW', label: 'Vàng nhạt' },
      { value: 'YELLOW', label: 'Vàng' },
      { value: 'RED', label: 'Đỏ' },
    ]);
    expect(formatReference(color.ref)).toBe('Vàng nhạt, Vàng');
  });

  it('rates a normal colour as normal and another as abnormal', () => {
    expect(interpret(color, 'YELLOW')).toBe('NORMAL');
    expect(interpret(color, 'RED')).toBe('ABNORMAL');
  });

  it('rejects a value outside the allowed list on submit', () => {
    const order = { kind: 'LAB', parameters: [color] };
    expect(validateResult(order, { values: { U_COLOR: 'TRACE' }, conclusion: '' })['value:U_COLOR']).toBe('Giá trị không hợp lệ');
    expect(validateResult(order, { values: { U_COLOR: 'YELLOW' }, conclusion: '' })['value:U_COLOR']).toBeUndefined();
  });
});
