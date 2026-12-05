import { ShieldCheck, Eye, Building2, MapPin, RefreshCw } from 'lucide-react';

export function QueueHeader({ canManage, currentRoom, handleManualRefresh, hasOwnWork, queueLoading, refreshing }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Danh sách chờ & Phân loại cận lâm sàng
          </h1>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-[#0d9488] border border-teal-200/80">
            Phòng máy: {currentRoom?.code || '---'}
          </span>
          {canManage ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/90 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Phòng bạn phụ trách
            </span>
          ) : hasOwnWork ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
              Còn chỉ định thuộc ca của bạn
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200/90 shadow-2xs">
              <Eye className="w-3.5 h-3.5 text-amber-600" />
              Chế độ chỉ xem
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
          <span className="flex items-center gap-1.5 text-slate-800 font-bold">
            <Building2 className="w-4 h-4 text-[#0d9488]" />
            <span>{currentRoom?.name || 'Phòng máy'}</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{currentRoom?.location || 'Đang cập nhật'}</span>
          </span>
          <span>•</span>
          <span className="text-slate-600">
            Phụ trách: <strong>{currentRoom?.activeTech || 'Chưa có'}</strong>
          </span>
        </div>
      </div>

      {/* Nút làm mới dữ liệu hàng đợi */}
      <button
        type="button"
        onClick={handleManualRefresh}
        disabled={refreshing || queueLoading}
        aria-label="Làm mới hàng đợi"
        className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
        title="Làm mới hàng đợi"
      >
        <RefreshCw className={`w-4 h-4 ${refreshing || queueLoading ? 'animate-spin text-[#0d9488]' : ''}`} />
      </button>
    </div>
  );
}
