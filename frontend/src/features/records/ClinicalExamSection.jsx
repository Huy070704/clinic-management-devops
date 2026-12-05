import { Stethoscope } from 'lucide-react';

export function ClinicalExamSection({ clinicalExam, reasonForVisit }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
        <Stethoscope className="w-4 h-4 text-[#127e7a]" />
        <span>Khám lâm sàng & Diễn biến bệnh</span>
      </h3>

      <div className="space-y-3 text-xs">
        <div>
          <span className="font-bold text-slate-700 block">Lý do vào viện / Triệu chứng ban đầu:</span>
          <p className="text-slate-800 mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 font-medium">
            {reasonForVisit || 'Không có mô tả'}
          </p>
        </div>

        {clinicalExam?.processOfIllness && (
          <div>
            <span className="font-bold text-slate-700 block">Quá trình bệnh lý:</span>
            <p className="text-slate-800 mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
              {clinicalExam.processOfIllness}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <span className="font-bold text-slate-700 block">Khám toàn thân:</span>
            <p className="text-slate-800 mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 min-h-[50px]">
              {clinicalExam?.generalExamination || 'Bình thường'}
            </p>
          </div>
          <div>
            <span className="font-bold text-slate-700 block">Khám bộ phận:</span>
            <p className="text-slate-800 mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 min-h-[50px]">
              {clinicalExam?.partExamination || 'Bình thường'}
            </p>
          </div>
        </div>

        {clinicalExam?.initialDiagnosis && (
          <div>
            <span className="font-bold text-slate-700 block">Chẩn đoán sơ bộ:</span>
            <p className="text-slate-800 mt-1 bg-teal-50/50 p-2.5 rounded-xl border border-teal-100 font-medium">
              {clinicalExam.initialDiagnosis}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
