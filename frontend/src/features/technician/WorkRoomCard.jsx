import { RefreshCw, MapPin, Clock } from 'lucide-react';

export function WorkRoomCard({ canManage, currentShift, handleManualRefresh, hasOwnWork, isRefreshing, lastRefreshedAt, loadingDashboard, room }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-teal-50 text-[#0d9488] border border-teal-200/80">
            Phòng: {room?.code || '—'}
          </span>
          {loadingDashboard ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200 shadow-2xs">
              <RefreshCw className="w-3 h-3 animate-spin text-teal-600" />
              Đang tải dữ liệu tổng quan…
            </span>
          ) : canManage ? (
            room?.activeTech?.startsWith('Chưa phân ca trực') ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                {room.activeTech}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Đang trong ca trực
              </span>
            )
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {hasOwnWork ? 'Ngoài ca trực · Còn chỉ định' : 'Ngoài ca trực · Chỉ xem'}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{room?.name || 'Tổng quan phòng cận lâm sàng'}</h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1 font-medium">
            {room?.location && (
              <span className="flex items-center gap-1 text-slate-700 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {room.location}
              </span>
            )}
            {currentShift && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Ca của bạn <strong className="text-slate-700">{currentShift.name} ({currentShift.time})</strong>
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleManualRefresh}
        disabled={isRefreshing}
        aria-label="Làm mới dữ liệu"
        className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
        title={`Làm mới dữ liệu (tự động mỗi 10 giây${lastRefreshedAt ? ` • lần cuối ${lastRefreshedAt.toLocaleTimeString('vi-VN')}` : ''})`}
      >
        <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#0d9488]' : ''}`} />
      </button>
    </div>
  );
}
