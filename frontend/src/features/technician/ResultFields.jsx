// cac khoi truong dung chung cho trang ket qua tung loai dich vu
import { Field, FieldError, INPUT_CLASS } from '../../components/FormFields';
import { useContext } from 'react';
import { ResultFiles } from './ResultFiles';
import { ResultApiContext } from './technicianData';
import { ResultSection } from './ResultEditor';

function invalid(id, error) {
  return error ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` } : {};
}

export function TextAreaField({ id, label, value, onChange, readOnly, error, required, rows = 3, hint, mono }) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        disabled={readOnly}
        className={`${INPUT_CLASS} ${mono ? 'font-mono text-[13px] leading-6' : ''}`}
        {...invalid(id, error)}
      />
    </Field>
  );
}

export function ConclusionSection({ form, set, errors, readOnly, label = 'Kết luận', children }) {
  return (
    <ResultSection title={label}>
      <TextAreaField
        id="result-conclusion"
        label={label}
        required
        value={form.conclusion}
        onChange={(value) => set('conclusion', value)}
        readOnly={readOnly}
        error={errors.conclusion}
      />
      {children}
    </ResultSection>
  );
}

// nguoi ky phieu = KTV thuc hien (dang dang nhap), khong cho nhap tay
export function SignerField({ order, label = 'Người ký phiếu' }) {
  return (
    <Field id="result-signer" label={label} hint="Cố định là tài khoản thực hiện dịch vụ (đang đăng nhập).">
      <p id="result-signer" className="text-sm font-semibold text-slate-800">{order.performer?.name ?? '—'}</p>
    </Field>
  );
}

// noi soi, sieu am: tai anh len (Cloudinary), bat buoc it nhat 1 anh
export function FilesSection({ form, set, readOnly, title = 'Hình ảnh', description, required = false, error, errors = {} }) {
  const { supportsFiles } = useContext(ResultApiContext);
  const hint = 'Cần ít nhất 1 ảnh.';
  return (
    <ResultSection
      title={required ? <>{title}<span className="text-rose-500 ml-0.5">*</span></> : title}
      description={description ? `${description} ${hint}` : hint}
    >
      {supportsFiles ? (
        <ResultFiles files={form.files ?? []} readOnly={readOnly} onChange={(files) => set('files', files)} />
      ) : (
        <p className="text-sm text-slate-500">Chức năng tải ảnh kết quả chưa được hỗ trợ.</p>
      )}
      {error && !readOnly && <FieldError id="result-files-error">{error}</FieldError>}
    </ResultSection>
  );
}
