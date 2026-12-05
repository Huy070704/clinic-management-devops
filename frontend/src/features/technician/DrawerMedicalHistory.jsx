import { ShieldAlert, AlertTriangle, CheckCircle2 } from 'lucide-react';

export function DrawerMedicalHistory({ currentOrder }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
        <ShieldAlert className="w-5 h-5 text-rose-600" />
        <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm uppercase tracking-wider">
          Tiền sử bệnh & Cảnh báo an toàn
        </h4>
      </div>

      {/* Cảnh báo dị ứng nổi bật (Allergies) */}
      <div className="space-y-1.5">
        <span className="text-slate-700 font-bold block text-xs">
          Cảnh báo dị ứng (Allergies):
        </span>
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 ${
            currentOrder.hasAllergyAlert
              ? 'bg-rose-50 border-rose-200/90 text-rose-950'
              : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          }`}
        >
          {currentOrder.hasAllergyAlert ? (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 animate-pulse" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          )}
          <div className="text-sm font-bold leading-relaxed">
            {currentOrder.allergies}
          </div>
        </div>
      </div>

      {/* Tiền sử bệnh nền */}
      <div className="space-y-1.5 pt-1">
        <span className="text-slate-600 font-bold block text-xs">
          Tiền sử bệnh nền & phẫu thuật:
        </span>
        <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-slate-800 font-medium text-sm leading-relaxed">
          {currentOrder.medicalHistory}
        </p>
      </div>
    </div>
  );
}
