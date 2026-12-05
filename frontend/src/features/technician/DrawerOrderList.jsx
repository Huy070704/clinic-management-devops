import { Microscope, Building2 } from 'lucide-react';

export function DrawerOrderList({ currentOrder }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <Microscope className="w-5 h-5 text-[#0d9488]" />
          <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm uppercase tracking-wider">
            Danh sách chỉ định cận lâm sàng trong ngày
          </h4>
        </div>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
          {currentOrder.allOrdersToday?.length || 1} dịch vụ
        </span>
      </div>

      <div className="space-y-2.5">
        {currentOrder.allOrdersToday?.map((subOrder) => (
          <div
            key={subOrder.id}
            className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              subOrder.isCurrentRoom
                ? 'bg-[#dcefec]/50 border-[#0d9488]/40 ring-1 ring-[#0d9488]/30 shadow-2xs'
                : 'bg-slate-50 border-slate-200/80'
            }`}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-slate-900 text-sm">
                  {subOrder.serviceName}
                </span>
                {subOrder.isCurrentRoom && (
                  <span className="px-2.5 py-0.5 bg-[#0d9488] text-white rounded-md text-xs font-bold shadow-2xs">
                    Tại phòng này
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{subOrder.roomName}</span>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap border self-start sm:self-auto shadow-2xs ${
                subOrder.status === 'COMPLETED'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : subOrder.status === 'IN_PROGRESS'
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : subOrder.status === 'CANCELLED'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-sky-50 text-sky-700 border-sky-200'
              }`}
            >
              {subOrder.status === 'COMPLETED' && 'Đã có kết quả'}
              {subOrder.status === 'IN_PROGRESS' && 'Đang thực hiện'}
              {subOrder.status === 'WAITING' && 'Chờ tiếp nhận'}
              {subOrder.status === 'CANCELLED' && 'Đã từ chối'}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400 italic">
        * Kỹ thuật viên có thể xem lịch trình các phòng để hướng dẫn bệnh nhân di chuyển sau khi thực hiện xong kỹ thuật này.
      </p>
    </div>
  );
}
