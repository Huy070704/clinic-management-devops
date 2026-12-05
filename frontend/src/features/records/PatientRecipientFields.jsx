import { User, UserCheck } from 'lucide-react';

export function PatientRecipientFields({ documentDate, getFieldError, markTouched, patientCccd, patientName, recipientType, representativeCccd, representativeName, setDocumentDate, setRecipientType, setRepresentativeCccd, setRepresentativeName, setTouched, todayStr }) {
  return (
    <div className="space-y-3 pt-1 border-t border-slate-200/60 animate-in fade-in duration-150">
      <div className="space-y-1">
        <label className="text-xs font-semibold text-slate-700">Đối tượng tiếp nhận:</label>
        <div className="grid grid-cols-2 gap-2">
          <label
            className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-all ${
              recipientType === 'SELF'
                ? 'border-[#127e7a] bg-teal-50/70 text-[#127e7a] font-bold'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <input
              type="radio"
              name="recipientTypeRadio"
              value="SELF"
              checked={recipientType === 'SELF'}
              onChange={() => {
                setRecipientType('SELF');
                setTouched({});
              }}
              className="accent-[#127e7a]"
            />
            <User className="w-3.5 h-3.5" />
            <span>Bản thân người bệnh</span>
          </label>

          <label
            className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-all ${
              recipientType === 'REPRESENTATIVE'
                ? 'border-[#127e7a] bg-teal-50/70 text-[#127e7a] font-bold'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <input
              type="radio"
              name="recipientTypeRadio"
              value="REPRESENTATIVE"
              checked={recipientType === 'REPRESENTATIVE'}
              onChange={() => {
                setRecipientType('REPRESENTATIVE');
                setTouched({});
              }}
              className="accent-[#127e7a]"
            />
            <UserCheck className="w-3.5 h-3.5" />
            <span>Người đại diện hợp pháp</span>
          </label>
        </div>
      </div>

      {/* Nếu là Bản thân: Tự điền và khóa read-only */}
      {recipientType === 'SELF' && (
        <div className="space-y-2 p-2.5 bg-slate-100/80 rounded-lg border border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600">Họ và tên người bệnh:</label>
              <input
                type="text"
                readOnly
                value={patientName || 'Chưa có thông tin'}
                className="w-full text-xs bg-slate-200/70 border border-slate-300 rounded px-2.5 py-1.5 text-slate-700 font-semibold cursor-not-allowed select-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600">Số CCCD (từ hồ sơ):</label>
              <input
                type="text"
                readOnly
                value={patientCccd || 'Chưa cập nhật CCCD'}
                className="w-full text-xs font-mono bg-slate-200/70 border border-slate-300 rounded px-2.5 py-1.5 text-slate-700 font-semibold cursor-not-allowed select-none"
              />
              {getFieldError('selfCccd') && (
                <p className="text-[11px] text-rose-500 font-medium">{getFieldError('selfCccd')}</p>
              )}
            </div>
          </div>
          <span className="block text-[10px] text-slate-500 italic">
            * Thông tin được tự động trích xuất từ hồ sơ bệnh nhân và khóa không chỉnh sửa.
          </span>
        </div>
      )}

      {/* Nếu là Người đại diện: Mở ô trống nhập tay */}
      {recipientType === 'REPRESENTATIVE' && (
        <div className="space-y-2.5 p-2.5 bg-white rounded-lg border border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="representativeName" className="text-xs font-semibold text-slate-700">
                Họ và tên người đại diện <span className="text-rose-500 font-bold">*</span>:
              </label>
              <input
                id="representativeName"
                type="text"
                maxLength={255}
                value={representativeName}
                onChange={(e) => setRepresentativeName(e.target.value)}
                onBlur={() => markTouched('representativeName')}
                placeholder="Nhập đầy đủ họ và tên người đại diện..."
                className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                  getFieldError('representativeName')
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-200 focus:ring-[#127e7a]'
                }`}
              />
              {getFieldError('representativeName') && (
                <p className="text-[11px] text-rose-500 font-medium">{getFieldError('representativeName')}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="representativeCccd" className="text-xs font-semibold text-slate-700">
                Số CCCD người đại diện <span className="text-rose-500 font-bold">*</span> (12 số):
              </label>
              <input
                id="representativeCccd"
                type="text"
                maxLength={12}
                value={representativeCccd}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, ''); // chỉ nhận số
                  setRepresentativeCccd(val);
                }}
                onBlur={() => markTouched('representativeCccd')}
                placeholder="Nhập 12 chữ số CCCD..."
                className={`w-full text-xs font-mono bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                  getFieldError('representativeCccd')
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-200 focus:ring-[#127e7a]'
                }`}
              />
              {getFieldError('representativeCccd') && (
                <p className="text-[11px] text-rose-500 font-medium">{getFieldError('representativeCccd')}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="documentDate" className="text-xs font-semibold text-slate-700">
              Ngày văn bản ủy quyền <span className="text-slate-400 font-normal">(Không sau ngày hiện tại)</span>:
            </label>
            <input
              id="documentDate"
              type="date"
              max={todayStr}
              value={documentDate}
              onChange={(e) => setDocumentDate(e.target.value)}
              onBlur={() => markTouched('documentDate')}
              className={`w-full sm:w-1/2 text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                getFieldError('documentDate')
                  ? 'border-rose-400 focus:ring-rose-500'
                  : 'border-slate-200 focus:ring-[#127e7a]'
              }`}
            />
            {getFieldError('documentDate') && (
              <p className="text-[11px] text-rose-500 font-medium">{getFieldError('documentDate')}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
