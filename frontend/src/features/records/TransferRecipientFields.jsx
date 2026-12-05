export function TransferRecipientFields({ getFieldError, markTouched, setTransferFacilityCode, setTransferFacilityName, transferFacilityCode, transferFacilityName }) {
  return (
    <div className="pt-1 border-t border-slate-200/60 animate-in fade-in duration-150">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 space-y-1">
          <label htmlFor="transferFacilityName" className="text-xs font-semibold text-slate-700">
            Tên cơ sở KCB nhận <span className="text-rose-500 font-bold">*</span>:
          </label>
          <input
            id="transferFacilityName"
            type="text"
            maxLength={255}
            value={transferFacilityName}
            onChange={(e) => setTransferFacilityName(e.target.value)}
            onBlur={() => markTouched('transferFacilityName')}
            placeholder="VD: Bệnh viện Đa khoa Tỉnh, Bệnh viện Chợ Rẫy..."
            className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
              getFieldError('transferFacilityName')
                ? 'border-rose-400 focus:ring-rose-500'
                : 'border-slate-200 focus:ring-[#127e7a]'
            }`}
          />
          {getFieldError('transferFacilityName') && (
            <p className="text-[11px] text-rose-500 font-medium">{getFieldError('transferFacilityName')}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="transferFacilityCode" className="text-xs font-semibold text-slate-700">
            Mã cơ sở KCB nhận <span className="text-slate-400 font-normal">(Tùy chọn)</span>:
          </label>
          <input
            id="transferFacilityCode"
            type="text"
            maxLength={50}
            value={transferFacilityCode}
            onChange={(e) => setTransferFacilityCode(e.target.value)}
            onBlur={() => markTouched('transferFacilityCode')}
            placeholder="VD: 79001, 01001..."
            className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
              getFieldError('transferFacilityCode')
                ? 'border-rose-400 focus:ring-rose-500'
                : 'border-slate-200 focus:ring-[#127e7a]'
            }`}
          />
          {getFieldError('transferFacilityCode') && (
            <p className="text-[11px] text-rose-500 font-medium">{getFieldError('transferFacilityCode')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
