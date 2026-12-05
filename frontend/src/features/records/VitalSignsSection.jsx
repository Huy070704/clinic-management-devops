import { Heart } from 'lucide-react';

export function VitalSignsSection({ vitalSigns }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
        <Heart className="w-4 h-4 text-rose-500" />
        <span>Chỉ số sinh hiệu (Vital Signs)</span>
        {vitalSigns?.thoidiem && (
          <span className="text-xs font-normal text-slate-400">
            • Đo lúc {new Date(vitalSigns.thoidiem).toLocaleTimeString('vi-VN')}
          </span>
        )}
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">Mạch</span>
          <strong className="text-base font-extrabold text-slate-900 font-mono">
            {vitalSigns?.mach != null ? vitalSigns.mach : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">lần/phút</span>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">Nhiệt độ</span>
          <strong className="text-base font-extrabold text-slate-900 font-mono">
            {vitalSigns?.nhietdo != null ? vitalSigns.nhietdo : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">°C</span>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">Huyết áp</span>
          <strong className="text-base font-extrabold text-slate-900 font-mono">
            {vitalSigns?.huyetapTamthu != null && vitalSigns?.huyetapTamtruong != null
              ? `${vitalSigns.huyetapTamthu}/${vitalSigns.huyetapTamtruong}`
              : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">mmHg</span>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">Nhịp thở</span>
          <strong className="text-base font-extrabold text-slate-900 font-mono">
            {vitalSigns?.nhiptho != null ? vitalSigns.nhiptho : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">lần/phút</span>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">Cân nặng</span>
          <strong className="text-base font-extrabold text-slate-900 font-mono">
            {vitalSigns?.cannang != null ? vitalSigns.cannang : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">kg</span>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">Chiều cao</span>
          <strong className="text-base font-extrabold text-slate-900 font-mono">
            {vitalSigns?.chieucao != null ? vitalSigns.chieucao : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">cm</span>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">BMI</span>
          <strong className="text-base font-extrabold text-[#127e7a] font-mono">
            {vitalSigns?.bmi != null ? vitalSigns.bmi : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">kg/m²</span>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 text-center">
          <span className="text-[11px] text-slate-500 block font-medium">SpO₂</span>
          <strong className="text-base font-extrabold text-slate-900 font-mono">
            {vitalSigns?.spo2 != null ? `${vitalSigns.spo2}%` : '—'}
          </strong>
          <span className="text-[10px] text-slate-400 block">Độ bão hòa</span>
        </div>
      </div>
    </section>
  );
}
