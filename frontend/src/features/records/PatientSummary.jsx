import { User, ShieldAlert, Info } from 'lucide-react';
import { PATIENT_GENDER_LABELS } from '../visits/visitData';

export function PatientSummary({ address, age, citizenId, drugAllergies, gender, medicalHistorySummary, patientCode, patientName, phoneNumber }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#127e7a]/10 text-[#127e7a] shrink-0 font-bold">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-slate-900">{patientName || 'Chưa có tên'}</h2>
              <span className="text-xs font-extrabold text-[#127e7a] bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                {patientCode}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
              <span>
                {PATIENT_GENDER_LABELS[gender] ?? '—'} • {age != null ? `${age} tuổi` : '—'}
              </span>
              {citizenId && <span>• CCCD: {citizenId}</span>}
              {phoneNumber && <span>• SĐT: {phoneNumber}</span>}
              {address && <span>• Đ/c: {address}</span>}
            </div>
          </div>
        </div>

        {/* Nhãn cảnh báo Dị ứng thuốc nổi bật (Bắt buộc theo đặc tả UC-52) */}
        <div>
          {drugAllergies && drugAllergies.length > 0 ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs font-bold shadow-2xs">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Dị ứng: {drugAllergies.join(', ')}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-400 font-medium px-3 py-1 bg-slate-50 rounded-lg border border-slate-100">
              Chưa ghi nhận dị ứng thuốc
            </span>
          )}
        </div>
      </div>

      {/* Tiền sử bệnh */}
      {medicalHistorySummary && (
        <div className="text-xs bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-slate-700 flex items-start gap-2">
          <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-900">Tiền sử bệnh & yếu tố nguy cơ:</strong> {medicalHistorySummary}
          </div>
        </div>
      )}
    </section>
  );
}
