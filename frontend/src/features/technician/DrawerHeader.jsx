import { Eye, X } from 'lucide-react';

export function DrawerHeader({ canComplete, canManage, currentOrder, onClose }) {
  return (
    <div className="px-6 py-4 sm:py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/90 shrink-0">
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#0d9488]/10 text-[#0d9488] flex items-center justify-center font-black text-base sm:text-lg border border-[#0d9488]/20 shrink-0">
          #{currentOrder.queueNumber < 10 ? `0${currentOrder.queueNumber}` : currentOrder.queueNumber}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              {currentOrder.patientName}
            </h3>
            <span className="text-sm font-semibold text-slate-500">
              ({currentOrder.gender}, {currentOrder.age} tuổi)
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mt-0.5">
            <span className="font-mono font-bold text-slate-700 bg-slate-200/70 px-1.5 py-0.5 rounded text-xs">{currentOrder.patientId}</span>
            <span>•</span>
            <span>Phiếu: <strong className="text-slate-800 font-mono font-bold">{currentOrder.orderCode}</strong></span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {!canManage && !canComplete && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
            <Eye className="w-3.5 h-3.5 text-amber-600" />
            Chỉ xem
          </span>
        )}
        <span
          className={`px-3 py-1 rounded-full text-xs sm:text-sm font-bold border shadow-2xs ${
            currentOrder.priority === 'PRIORITY'
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-teal-50 text-teal-700 border-teal-200'
          }`}
        >
          {currentOrder.priorityLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          title="Đóng (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
