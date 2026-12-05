import { Stethoscope } from 'lucide-react';

export function DrawerClinicalInfo({ currentOrder }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
        <Stethoscope className="w-5 h-5 text-[#0d9488]" />
        <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm uppercase tracking-wider">
          Thông tin lâm sàng từ Bác sĩ chỉ định
        </h4>
      </div>

      {/* Lý do khám (Chief Complaint) */}
      <div className="space-y-1.5">
        <span className="text-slate-600 font-bold block text-xs">
          Lý do khám (Chief Complaint):
        </span>
        <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-slate-900 font-bold text-sm leading-relaxed">
          💬 {currentOrder.chiefComplaint}
        </div>
      </div>

      {/* Chẩn đoán sơ bộ kèm mã ICD-10 */}
      <div className="space-y-1.5">
        <span className="text-slate-600 font-bold block text-xs">
          Chẩn đoán sơ bộ & Mã ICD-10:
        </span>
        <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/80 text-teal-950 font-bold text-sm flex items-center justify-between gap-3">
          <span className="text-slate-900 font-extrabold">{currentOrder.clinicalDiagnosis}</span>
          <span className="px-2.5 py-1 bg-teal-600 text-white rounded-lg text-xs font-mono font-bold tracking-wider shrink-0 shadow-2xs">
            {currentOrder.icd10}
          </span>
        </div>
      </div>

      {/* Khám lâm sàng & Triệu chứng */}
      <div className="space-y-1.5">
        <span className="text-slate-600 font-bold block text-xs">
          Mô tả khám lâm sàng & Triệu chứng thực thể (Định vị vùng cần khảo sát):
        </span>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 leading-relaxed font-medium text-sm">
          {currentOrder.physicalExam}
        </div>
      </div>

      {/* Bác sĩ và phòng chỉ định */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs sm:text-sm">
        <div>
          <span className="text-slate-400 block text-xs">Bác sĩ chỉ định:</span>
          <p className="font-bold text-slate-900 text-sm mt-0.5">{currentOrder.doctorName}</p>
        </div>
        <div>
          <span className="text-slate-400 block text-xs">Nơi gửi y lệnh:</span>
          <p className="font-bold text-slate-900 text-sm mt-0.5">{currentOrder.doctorRoom}</p>
        </div>
      </div>
    </div>
  );
}
