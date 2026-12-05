const SELECT_CLASS =
  'w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#127e7a] focus:ring-2 focus:ring-teal-500/10 transition-all cursor-pointer disabled:bg-slate-50 disabled:text-slate-400';

export function DepartmentParentFields({ clinicalDepartments, errors, formData, handleDepartmentChange, handleRoomTypeChange, isEdit, paraclinicalDepartments }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {/* Cột trái: Chuyên khoa trực thuộc */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-semibold text-slate-700">
            Chuyên khoa trực thuộc <span className="text-rose-500">*</span>
          </label>
          {isEdit && (
            <span className="text-[10.5px] text-slate-400 italic">
              (Cố định)
            </span>
          )}
        </div>
        <select
          value={formData.departmentId}
          onChange={(e) => handleDepartmentChange(e.target.value)}
          disabled={isEdit}
          className={`${SELECT_CLASS} ${
            isEdit
              ? 'bg-slate-100 text-slate-600 cursor-not-allowed border-slate-200 opacity-90'
              : ''
          }`}
        >
          <option value="">-- Chọn chuyên khoa trực thuộc --</option>
          {clinicalDepartments.length > 0 && (
            <optgroup label="Khoa lâm sàng (Khám chữa bệnh)">
              {clinicalDepartments.map((dept) => (
                <option key={dept.id || dept.code} value={dept.id}>
                  {dept.name} ({dept.code}) - Khoa lâm sàng
                </option>
              ))}
            </optgroup>
          )}
          {paraclinicalDepartments.length > 0 && (
            <optgroup label="Khoa cận lâm sàng (Kỹ thuật / Xét nghiệm)">
              {paraclinicalDepartments.map((dept) => (
                <option key={dept.id || dept.code} value={dept.id}>
                  {dept.name} ({dept.code}) - Khoa cận lâm sàng
                </option>
              ))}
            </optgroup>
          )}
        </select>
        {errors.departmentId && (
          <p className="text-[11px] text-rose-500 mt-1">{errors.departmentId}</p>
        )}
      </div>

      {/* Cột phải: Loại phòng (thay thế vị trí của Vị trí / Tầng buồng) */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-semibold text-slate-700">
            Loại phòng <span className="text-rose-500">*</span>
          </label>
          {isEdit && (
            <span className="text-[10.5px] text-slate-400 italic">
              (Cố định)
            </span>
          )}
        </div>
        <select
          value={formData.type}
          onChange={(e) => handleRoomTypeChange(e.target.value)}
          disabled={isEdit}
          className={`${SELECT_CLASS} ${
            isEdit
              ? 'bg-slate-100 text-slate-600 cursor-not-allowed border-slate-200 opacity-90'
              : ''
          }`}
        >
          <option value="">-- Chưa chọn loại phòng --</option>
          <option value="EXAMINATION">Phòng khám lâm sàng</option>
          <option value="PARACLINICAL">Phòng khám cận lâm sàng</option>
        </select>
        {errors.type && (
          <p className="text-[11px] text-rose-500 mt-1">{errors.type}</p>
        )}
      </div>
    </div>
  );
}
