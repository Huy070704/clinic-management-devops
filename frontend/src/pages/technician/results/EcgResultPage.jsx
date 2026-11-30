import { ResultEditor, ResultSection } from '../../../components/paraclinicalResult/ResultEditor';
import {
  ConclusionSection, SignerField, TextAreaField,
} from '../../../components/paraclinicalResult/ResultFields';

// UC-67: phieu dien tim (1 o ket qua tu do: huyet ap + phan tich); phieu mau khong co anh
export function EcgResultPage({ order, api }) {
  return (
    <ResultEditor order={order} api={api}>
      {({ form, set, errors, readOnly, templateButton }) => (
        <>
          <ResultSection title="1. Kết quả" description="Huyết áp và phân tích điện tim; mục nào không đo thì bỏ qua." action={templateButton}>
            <TextAreaField
              id="result-description"
              label="Kết quả"
              required
              rows={12}
              mono
              value={form.description}
              onChange={(value) => set('description', value)}
              readOnly={readOnly}
              error={errors.description}
            />
          </ResultSection>
          <ConclusionSection form={form} set={set} errors={errors} readOnly={readOnly} label="2. Kết luận">
            <div className="max-w-md">
              <SignerField order={order} form={form} set={set} readOnly={readOnly} label="Bác sĩ ký phiếu" />
            </div>
          </ConclusionSection>
        </>
      )}
    </ResultEditor>
  );
}

export default EcgResultPage;
