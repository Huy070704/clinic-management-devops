import { ResultEditor, ResultSection } from '../../../components/paraclinicalResult/ResultEditor';
import {
  ConclusionSection, FilesSection, SignerField, TextAreaField,
} from '../../../components/paraclinicalResult/ResultFields';

// UC-67: phieu noi soi (4 anh + 1 o mo ta tu do: co nguoi khong soi het cac vi tri)
export function EndoscopyResultPage({ order, api }) {
  return (
    <ResultEditor order={order} api={api}>
      {({ form, set, errors, readOnly, templateButton }) => (
        <>
          <FilesSection
            form={form}
            set={set}
            readOnly={readOnly}
            required
            error={errors.files} errors={errors}
            title="Hình ảnh nội soi"
            description="Bốn ảnh đầu tiên được in thành một hàng trên phiếu. Ghi chú thích vị trí cho từng ảnh."
          />
          <ResultSection
            title="Mô tả nội soi"
            description="Mỗi vị trí một dòng; vị trí nào không soi thì bỏ qua."
            action={templateButton}
          >
            <TextAreaField
              id="result-description"
              label="Mô tả"
              required
              rows={10}
              mono
              value={form.description}
              onChange={(value) => set('description', value)}
              readOnly={readOnly}
              error={errors.description}
            />
          </ResultSection>
          <ConclusionSection form={form} set={set} errors={errors} readOnly={readOnly}>
            <div className="max-w-md">
              <SignerField order={order} form={form} set={set} readOnly={readOnly} />
            </div>
          </ConclusionSection>
        </>
      )}
    </ResultEditor>
  );
}

export default EndoscopyResultPage;
