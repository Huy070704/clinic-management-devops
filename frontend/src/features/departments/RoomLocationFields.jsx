const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#127e7a] focus:ring-2 focus:ring-teal-500/10 transition-all placeholder:text-slate-400 disabled:bg-slate-50 disabled:text-slate-400';

const SELECT_CLASS =
  'w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#127e7a] focus:ring-2 focus:ring-teal-500/10 transition-all cursor-pointer disabled:bg-slate-50 disabled:text-slate-400';

export function RoomLocationFields({ effectiveServiceGroupId, errors, filteredServiceGroups, formData, handleChange, initialData, isEdit }) {
  return (
    <div
      className={`grid grid-cols-1 ${
        formData.type === 'PARACLINICAL' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
      } gap-3.5`}
    >
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Vị trí / Tầng buồng <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          maxLength={255}
          value={formData.location}
          onChange={(e) => handleChange('location', e.target.value)}
          placeholder="VD: Tòa A - Tầng 1 - P.102"
          className={INPUT_CLASS}
        />
        {errors.location && (
          <p className="text-[11px] text-rose-500 mt-1">{errors.location}</p>
        )}
      </div>

      {/* Nhóm dịch vụ kỹ thuật (chỉ xuất hiện cho phòng Cận lâm sàng) */}
      {formData.type === 'PARACLINICAL' && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nhóm dịch vụ kỹ thuật <span className="text-rose-500">*</span>
          </label>
          <select
            value={effectiveServiceGroupId || ''}
            onChange={(e) => handleChange('serviceGroupId', e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">
              {filteredServiceGroups.length > 0
                ? '-- Chọn nhóm dịch vụ --'
                : '-- Không có nhóm dịch vụ phù hợp --'}
            </option>
            {filteredServiceGroups.map((g) => (
              <option key={g.id || g.code} value={g.id}>
                {g.name} ({g.code})
              </option>
            ))}
          </select>
          {errors.serviceGroupId && (
            <p className="text-[11px] text-rose-500 mt-1">{errors.serviceGroupId}</p>
          )}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Trạng thái</label>
        <select
          value={formData.status}
          onChange={(e) => handleChange('status', e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="ACTIVE">Đang hoạt động</option>
          <option
            value="INACTIVE"
            disabled={Boolean(
              isEdit &&
                (initialData?.hasDoctorOnDutyToday ||
                  initialData?.doctorOnDutyToday ||
                  initialData?.hasActiveVisitsToday ||
                  initialData?.hasFutureDutySchedules)
            )}
          >
            Tạm ngưng
            {isEdit && (initialData?.hasDoctorOnDutyToday || initialData?.doctorOnDutyToday)
              ? ` (Có ${initialData?.type === 'EXAMINATION' ? 'BS' : 'nhân sự'} trực hôm nay)`
              : isEdit && initialData?.hasActiveVisitsToday
              ? ' (Đang có bệnh nhân)'
              : isEdit && initialData?.hasFutureDutySchedules
              ? ' (Còn ca trực tương lai)'
              : ''}
          </option>
        </select>
        {isEdit && (initialData?.hasDoctorOnDutyToday || initialData?.doctorOnDutyToday) && (
          <p className="text-[11px] text-amber-600 mt-1">
            Phòng đang có {initialData?.type === 'EXAMINATION' ? 'bác sĩ' : 'bác sĩ/kỹ thuật viên'} trực trong ngày
            {initialData?.doctorOnDutyToday ? ` (${initialData.doctorOnDutyToday})` : ''}.
            Không thể tạm ngưng.
          </p>
        )}
        {isEdit && !initialData?.hasDoctorOnDutyToday && !initialData?.doctorOnDutyToday && initialData?.hasActiveVisitsToday && (
          <p className="text-[11px] text-amber-600 mt-1">
            Phòng đang có bệnh nhân chờ hoặc đang khám dở trong ngày. Không thể tạm ngưng.
          </p>
        )}
        {isEdit && !initialData?.hasDoctorOnDutyToday && !initialData?.doctorOnDutyToday && !initialData?.hasActiveVisitsToday && initialData?.hasFutureDutySchedules && (
          <p className="text-[11px] text-amber-600 mt-1">
            Phòng còn nhân viên được xếp ca trực trong các ngày tới. Không thể tạm ngưng.
          </p>
        )}
        {errors.status && <p className="text-[11px] text-rose-500 mt-1">{errors.status}</p>}
      </div>
    </div>
  );
}
