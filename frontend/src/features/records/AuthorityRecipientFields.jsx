export function AuthorityRecipientFields({ authorityDocDate, authorityName, authorityType, authorityTypeOther, documentNotes, documentNumber, getFieldError, markTouched, setAuthorityDocDate, setAuthorityName, setAuthorityType, setAuthorityTypeOther, setDocumentNotes, setDocumentNumber, todayStr }) {
  return (
    <div className="space-y-2 pt-1 border-t border-slate-200/60 animate-in fade-in duration-150">
      {authorityType === 'KHAC' ? (
        <>
          {/* Hàng 1 khi chọn Khác: Loại cơ quan & Chi tiết loại cơ quan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-0.5">
              <label htmlFor="authorityType" className="text-xs font-semibold text-slate-700">
                Loại cơ quan <span className="text-rose-500 font-bold">*</span>:
              </label>
              <select
                id="authorityType"
                value={authorityType}
                onChange={(e) => setAuthorityType(e.target.value)}
                onBlur={() => markTouched('authorityType')}
                className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                  getFieldError('authorityType')
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-200 focus:ring-[#127e7a]'
                }`}
              >
                <option value="">-- Chọn loại cơ quan --</option>
                <option value="CONG_AN">Cơ quan Công an / CSĐT</option>
                <option value="TOA_AN">Tòa án nhân dân</option>
                <option value="VIEN_KIEM_SAT">Viện kiểm sát nhân dân</option>
                <option value="THANH_TRA">Thanh tra y tế / Quản lý nhà nước</option>
                <option value="KHAC">Khác (Tự nhập loại cơ quan)</option>
              </select>
              {getFieldError('authorityType') && (
                <p className="text-[11px] text-rose-500 font-medium">{getFieldError('authorityType')}</p>
              )}
            </div>

            <div className="space-y-0.5 animate-in fade-in duration-150">
              <label htmlFor="authorityTypeOther" className="text-xs font-semibold text-slate-700">
                Chi tiết loại cơ quan <span className="text-rose-500 font-bold">*</span>:
              </label>
              <input
                id="authorityTypeOther"
                type="text"
                maxLength={100}
                value={authorityTypeOther}
                onChange={(e) => setAuthorityTypeOther(e.target.value)}
                onBlur={() => markTouched('authorityTypeOther')}
                placeholder="VD: Cơ quan Thi hành án dân sự, Bảo hiểm Xã hội..."
                className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                  getFieldError('authorityTypeOther')
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-slate-200 focus:ring-[#127e7a]'
                }`}
              />
              {getFieldError('authorityTypeOther') && (
                <p className="text-[11px] text-rose-500 font-medium">{getFieldError('authorityTypeOther')}</p>
              )}
            </div>
          </div>

          {/* Hàng 2 khi chọn Khác: Tên cơ quan / đơn vị */}
          <div className="space-y-0.5">
            <label htmlFor="authorityName" className="text-xs font-semibold text-slate-700">
              Tên cơ quan / đơn vị <span className="text-rose-500 font-bold">*</span>:
            </label>
            <input
              id="authorityName"
              type="text"
              maxLength={255}
              value={authorityName}
              onChange={(e) => setAuthorityName(e.target.value)}
              onBlur={() => markTouched('authorityName')}
              placeholder="VD: Cục THADS TP. Hà Nội, BHXH TP. Hồ Chí Minh..."
              className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                getFieldError('authorityName')
                  ? 'border-rose-400 focus:ring-rose-500'
                  : 'border-slate-200 focus:ring-[#127e7a]'
              }`}
            />
            {getFieldError('authorityName') && (
              <p className="text-[11px] text-rose-500 font-medium">{getFieldError('authorityName')}</p>
            )}
          </div>
        </>
      ) : (
        /* Hàng 1 khi chọn loại có sẵn: Loại cơ quan và Tên cơ quan chung 1 hàng 2 cột */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-0.5">
            <label htmlFor="authorityType" className="text-xs font-semibold text-slate-700">
              Loại cơ quan <span className="text-rose-500 font-bold">*</span>:
            </label>
            <select
              id="authorityType"
              value={authorityType}
              onChange={(e) => setAuthorityType(e.target.value)}
              onBlur={() => markTouched('authorityType')}
              className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                getFieldError('authorityType')
                  ? 'border-rose-400 focus:ring-rose-500'
                  : 'border-slate-200 focus:ring-[#127e7a]'
              }`}
            >
              <option value="">-- Chọn loại cơ quan --</option>
              <option value="CONG_AN">Cơ quan Công an / CSĐT</option>
              <option value="TOA_AN">Tòa án nhân dân</option>
              <option value="VIEN_KIEM_SAT">Viện kiểm sát nhân dân</option>
              <option value="THANH_TRA">Thanh tra y tế / Quản lý nhà nước</option>
              <option value="KHAC">Khác (Tự nhập loại cơ quan)</option>
            </select>
            {getFieldError('authorityType') && (
              <p className="text-[11px] text-rose-500 font-medium">{getFieldError('authorityType')}</p>
            )}
          </div>

          <div className="space-y-0.5">
            <label htmlFor="authorityName" className="text-xs font-semibold text-slate-700">
              Tên cơ quan / đơn vị <span className="text-rose-500 font-bold">*</span>:
            </label>
            <input
              id="authorityName"
              type="text"
              maxLength={255}
              value={authorityName}
              onChange={(e) => setAuthorityName(e.target.value)}
              onBlur={() => markTouched('authorityName')}
              placeholder="VD: Cơ quan CSĐT Công an Quận Cầu Giấy"
              className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
                getFieldError('authorityName')
                  ? 'border-rose-400 focus:ring-rose-500'
                  : 'border-slate-200 focus:ring-[#127e7a]'
              }`}
            />
            {getFieldError('authorityName') && (
              <p className="text-[11px] text-rose-500 font-medium">{getFieldError('authorityName')}</p>
            )}
          </div>
        </div>
      )}

      {/* Hàng: Số văn bản & Ngày văn bản */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-0.5">
          <label htmlFor="documentNumber" className="text-xs font-semibold text-slate-700">
            Số văn bản yêu cầu <span className="text-rose-500 font-bold">*</span>:
          </label>
          <input
            id="documentNumber"
            type="text"
            maxLength={100}
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value)}
            onBlur={() => markTouched('documentNumber')}
            placeholder="VD: 123/CV-CSĐT"
            className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
              getFieldError('documentNumber')
                ? 'border-rose-400 focus:ring-rose-500'
                : 'border-slate-200 focus:ring-[#127e7a]'
            }`}
          />
          {getFieldError('documentNumber') && (
            <p className="text-[11px] text-rose-500 font-medium">{getFieldError('documentNumber')}</p>
          )}
        </div>

        <div className="space-y-0.5">
          <label htmlFor="authorityDocDate" className="text-xs font-semibold text-slate-700">
            Ngày văn bản <span className="text-rose-500 font-bold">*</span>:
          </label>
          <input
            id="authorityDocDate"
            type="date"
            max={todayStr}
            value={authorityDocDate}
            onChange={(e) => setAuthorityDocDate(e.target.value)}
            onBlur={() => markTouched('authorityDocDate')}
            className={`w-full text-xs bg-white border rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 ${
              getFieldError('authorityDocDate')
                ? 'border-rose-400 focus:ring-rose-500'
                : 'border-slate-200 focus:ring-[#127e7a]'
            }`}
          />
          {getFieldError('authorityDocDate') && (
            <p className="text-[11px] text-rose-500 font-medium">{getFieldError('authorityDocDate')}</p>
          )}
        </div>
      </div>

      {/* Hàng: Ghi chú 1 dòng */}
      <div className="space-y-0.5">
        <label htmlFor="documentNotes" className="text-xs font-semibold text-slate-700">
          Ghi chú <span className="text-slate-400 font-normal">(Không bắt buộc)</span>:
        </label>
        <input
          type="text"
          id="documentNotes"
          maxLength={255}
          value={documentNotes}
          onChange={(e) => setDocumentNotes(e.target.value)}
          placeholder="Nội dung / lý do yêu cầu (VD: Phục vụ điều tra vụ án...)"
          className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#127e7a]"
        />
      </div>
    </div>
  );
}
