import { Button } from '../../components/Button';
import { Building2, DoorOpen, X, Info } from 'lucide-react';
import { RoomServicePicker } from './RoomServicePicker';
import { RoomLocationFields } from './RoomLocationFields';
import { DepartmentParentFields } from './DepartmentParentFields';
import { useDepartmentForm } from './useDepartmentForm';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#127e7a] focus:ring-2 focus:ring-teal-500/10 transition-all placeholder:text-slate-400 disabled:bg-slate-50 disabled:text-slate-400';

const SELECT_CLASS =
  'w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#127e7a] focus:ring-2 focus:ring-teal-500/10 transition-all cursor-pointer disabled:bg-slate-50 disabled:text-slate-400';

/**
 * Modal chỉ mount phần nội dung khi đang mở; mỗi lần mở (hoặc đổi item/loại/chế độ)
 * sẽ mount lại nên form được khởi tạo sạch mà không cần setState trong effect.
 */
export function DepartmentFormModal(props) {
  if (!props.isOpen) return null;
  const { mode = 'CREATE', targetType = 'ROOM', initialData = null } = props;
  return (
    <DepartmentFormModalContent
      key={`${mode}-${targetType}-${initialData?.id ?? 'new'}`}
      {...props}
    />
  );
}

function DepartmentFormModalContent({
  mode = 'CREATE', // 'CREATE' | 'EDIT'
  targetType = 'ROOM', // 'ROOM' | 'DEPARTMENT'
  initialData = null,
  departments = [],
  existingItems = [],
  onSave,
  onClose,
}) {
  const {
    assignedServices,
    clinicalDepartments,
    currentGroupObj,
    deptServicesError,
    deptServicesLoading,
    effectiveServiceGroupId,
    errors,
    filteredServiceGroups,
    formData,
    handleChange,
    handleDepartmentChange,
    handleRoomTypeChange,
    handleSubmit,
    isEdit,
    isRoom,
    paraclinicalDepartments,
    submitting,
  } = useDepartmentForm({ departments, existingItems, initialData, mode, onClose, onSave, targetType });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-[2px] animate-in fade-in duration-150">
      <div
        className={`w-full ${
          isRoom ? 'max-w-3xl' : 'max-w-lg'
        } rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-[#e3ece9] transition-all transform scale-100 max-h-[92vh] flex flex-col`}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isRoom ? 'bg-teal-50 text-[#0d9488]' : 'bg-blue-50 text-blue-600'
              }`}
            >
              {isRoom ? <DoorOpen className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#142534] tracking-tight">
                {isEdit
                  ? isRoom
                    ? 'Chỉnh sửa phòng chức năng'
                    : 'Chỉnh sửa chuyên khoa'
                  : isRoom
                  ? 'Thêm mới phòng chức năng'
                  : 'Thêm mới chuyên khoa'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isEdit
                  ? `Cập nhật thông số chi tiết & danh mục dịch vụ cho ${formData.name || formData.code}`
                  : isRoom
                  ? 'Khai báo buồng khám chuyên khoa hoặc phòng khám cận lâm sàng'
                  : 'Tạo mới danh mục chuyên khoa cấp cao'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body with scroll */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto flex-1 pr-1 text-xs">
          {/* Section 1: Thông tin nhận diện cơ bản */}
          <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-100 space-y-3.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
              <Info className="w-3.5 h-3.5 text-[#127e7a]" />
              <span>Thông tin định danh & phân cấp</span>
            </div>

            {/* Mã & Tên */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isRoom ? 'Mã phòng' : 'Mã khoa'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isEdit}
                  maxLength={isRoom ? 20 : 50}
                  value={formData.code}
                  onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                  placeholder={isRoom ? 'VD: PK-NOI-01' : 'VD: KHOA-NOI'}
                  className={INPUT_CLASS}
                />
                {errors.code && <p className="text-[11px] text-rose-500 mt-1">{errors.code}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isRoom ? 'Tên phòng' : 'Tên khoa'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder={isRoom ? 'VD: Phòng khám Nội 1' : 'VD: Khoa Nội Tổng Hợp'}
                  className={INPUT_CLASS}
                />
                {errors.name && <p className="text-[11px] text-rose-500 mt-1">{errors.name}</p>}
              </div>
            </div>

            {/* Chuyên khoa trực thuộc & Loại phòng (khi là phòng) */}
            {isRoom ? (
              <>
                <DepartmentParentFields
                  clinicalDepartments={clinicalDepartments}
                  errors={errors}
                  formData={formData}
                  handleDepartmentChange={handleDepartmentChange}
                  handleRoomTypeChange={handleRoomTypeChange}
                  isEdit={isEdit}
                  paraclinicalDepartments={paraclinicalDepartments}
                />

                {/* Hàng 3: Vị trí / Tầng buồng (nằm ở chỗ Loại phòng cũ) & Nhóm dịch vụ kỹ thuật & Trạng thái */}
                <RoomLocationFields
                  effectiveServiceGroupId={effectiveServiceGroupId}
                  errors={errors}
                  filteredServiceGroups={filteredServiceGroups}
                  formData={formData}
                  handleChange={handleChange}
                  initialData={initialData}
                  isEdit={isEdit}
                />
              </>
            ) : (
              /* Dành cho CHUYÊN KHOA */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Phân loại chuyên khoa
                    </label>
                    {isEdit && (
                      <span className="text-[10.5px] text-slate-400 italic">
                        (Cố định)
                      </span>
                    )}
                  </div>
                  <select
                    value={formData.type}
                    onChange={(e) => handleChange('type', e.target.value)}
                    disabled={isEdit}
                    className={`${SELECT_CLASS} ${
                      isEdit
                        ? 'bg-slate-100 text-slate-600 cursor-not-allowed border-slate-200 opacity-90'
                        : ''
                    }`}
                  >
                    <option value="CLINICAL">Lâm sàng (Khám chữa bệnh)</option>
                    <option value="PARACLINICAL">Cận lâm sàng (Xét nghiệm/CĐHA/TDCN)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Trạng thái</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="ACTIVE">Đang hoạt động</option>
                    <option value="INACTIVE">Đang khóa</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Section 2 (Chỉ cho ROOM): Dịch vụ y tế phòng tiếp nhận phục vụ */}
          {isRoom && (
            <RoomServicePicker
              assignedServices={assignedServices}
              currentGroupObj={currentGroupObj}
              deptServicesError={deptServicesError}
              deptServicesLoading={deptServicesLoading}
              effectiveServiceGroupId={effectiveServiceGroupId}
              formData={formData}
            />
          )}



          {/* Mô tả (cho Chuyên khoa) */}
          {!isRoom && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Mô tả chức năng & nhiệm vụ
                </label>
                <span className="text-[10.5px] text-slate-400">
                  {formData.description?.length || 0}/500
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={500}
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Mô tả các lĩnh vực khám chữa bệnh, điều trị chuyên sâu của khoa..."
                className={`${INPUT_CLASS} resize-none`}
              />
              {errors.description && (
                <p className="text-[11px] text-rose-500 mt-1">{errors.description}</p>
              )}
            </div>
          )}

          {/* Footer buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" variant="mint" size="sm" disabled={submitting}>
              {submitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : isRoom ? 'Thêm phòng' : 'Thêm chuyên khoa'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DepartmentFormModal;

