import { User, AlertCircle, CheckCircle2 } from 'lucide-react';

export function DutyStaffPicker({ availableStaff, errors, formData, handleStaffChange, isPrimary, roleName, selectedStaff }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
          {roleName ? `${roleName.toUpperCase()} PHỤ TRÁCH CA` : 'NHÂN VIÊN PHỤ TRÁCH CA'} <span className="text-rose-500">*</span>
        </label>
        {availableStaff.length > 0 && (
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
            isPrimary
              ? 'text-teal-700 bg-teal-50 border-teal-200'
              : 'text-sky-700 bg-sky-50 border-sky-200'
          }`}>
            {isPrimary
              ? `Phòng có ${availableStaff.length} ${roleName} phụ trách`
              : `${availableStaff.length} ${roleName} phù hợp`}
          </span>
        )}
      </div>
      <div className="relative">
        <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <select
          value={formData.staffAccountId}
          onChange={e => handleStaffChange(e.target.value)}
          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer ${
            errors.staffAccountId || errors.staffConflict ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
          }`}
        >
          <option value="">
            {isPrimary
              ? `-- Chọn ${roleName ? roleName.toLowerCase() : 'bác sĩ'} tại phòng này --`
              : `-- Chọn ${roleName ? roleName.toLowerCase() : 'bác sĩ'} tại phòng này --`}
          </option>
          {availableStaff.map(s => (
            <option key={s.id} value={s.id}>
              {s.fullName || s.name} ({s.role === 'DOCTOR' ? 'Bác sĩ' : 'Kỹ thuật viên'})
              {!isPrimary && s.departmentName ? ` - ${s.departmentName}` : ''}
            </option>
          ))}
        </select>
      </div>
      {errors.staffAccountId && (
        <p className="text-xs text-rose-500 mt-1">{errors.staffAccountId}</p>
      )}

      {/* Cảnh báo khi phòng chưa có nhân viên liên kết */}
      {availableStaff.length === 0 && (
        <div className="mt-2 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Chưa có {roleName} liên kết với phòng này:</span>{' '}
            Phòng khám này hiện chưa có {roleName} nào được phân công làm việc trong hệ thống. Vui lòng vào mục <strong>Quản lý Tài khoản</strong> để gán {roleName} vào phòng này trước khi phân công ca trực.
          </div>
        </div>
      )}

      {/* Thông tin phản hồi về nhân viên được chọn */}
      {selectedStaff && (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-teal-800 bg-teal-50/90 px-3 py-1.5 rounded-xl border border-teal-200/80 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span>
            {isPrimary ? `${roleName} trực thuộc phòng:` : `${roleName} phụ trách ca:`}{' '}
            <strong className="font-semibold text-teal-950">
              {selectedStaff.fullName || selectedStaff.name} ({selectedStaff.role === 'DOCTOR' ? 'Bác sĩ' : 'Kỹ thuật viên'})
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
