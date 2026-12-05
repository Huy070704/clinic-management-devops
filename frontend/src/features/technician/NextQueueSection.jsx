import { ListOrdered, ArrowRight, Clock } from 'lucide-react';
import { PatientMeta, DoctorLine } from './QueuePatientParts';

function queueNumberLabel(number) {
  if (number === null || number === undefined) return '—';
  return number < 10 ? `0${number}` : String(number);
}

export function NextQueueSection({ groupedNextQueue, loadingDashboard, navigate, room, stats }) {
  return (
    <section aria-labelledby="next-queue-title" className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#0d9488] flex items-center justify-center font-bold">
              <ListOrdered className="w-4 h-4" />
            </div>
            <div>
              <h2 id="next-queue-title" className="text-sm font-extrabold text-slate-900">Bệnh nhân sắp tới lượt</h2>
              <p className="text-[11px] text-slate-500">Đầu hàng đợi phòng {room?.code || '—'}</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate('/technician/queue')} className="inline-flex items-center gap-1 text-xs font-bold text-[#0d9488] hover:text-[#0f766e] transition-colors cursor-pointer group">
            <span>Xem tất cả ({stats.waiting})</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {loadingDashboard ? (
          <p className="py-6 text-center text-xs text-slate-400">Đang tải danh sách bệnh nhân…</p>
        ) : groupedNextQueue.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">Không có bệnh nhân nào đang chờ.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {groupedNextQueue.slice(0, 5).map((item) => {
              const hasMultiple = item.roomServices && item.roomServices.length > 1;
              const mainService = item.roomServices?.[0] || item;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => navigate('/technician/queue')}
                    className="w-full text-left py-3 px-2.5 rounded-xl hover:bg-slate-50/90 transition-all cursor-pointer group space-y-1.5"
                    title="Mở màn hình hàng đợi"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-wrap">
                        <span className="font-extrabold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200/80 text-xs shrink-0 font-mono">
                          #{queueNumberLabel(item.queueNumber)}
                        </span>
                        <span className="text-xs font-bold text-slate-900 group-hover:text-[#0d9488] transition-colors truncate">
                          {item.patientName}
                        </span>
                        <PatientMeta item={item} />
                        {item.priority === 'PRIORITY' && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200 shrink-0" title={item.priorityLabel}>
                            Ưu tiên
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#0d9488] border border-teal-200/80 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                        {item.isCheckedIn ? 'Đã có mặt' : 'Đang chờ gọi'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-slate-800 font-medium truncate">{mainService.serviceName}</span>
                        {hasMultiple && (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200/90 whitespace-nowrap shadow-2xs cursor-help"
                            title={item.roomServices.slice(1).map((s) => s.serviceName).join(', ')}
                          >
                            +{item.roomServices.length - 1} dịch vụ khác
                          </span>
                        )}
                      </div>
                      {item.orderTime && (
                        <span className="text-[11px] text-slate-400 shrink-0 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {item.orderTime}
                        </span>
                      )}
                    </div>
                    <DoctorLine item={item} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
        * Ưu tiên trước, sau đó theo số thứ tự tăng dần.
      </p>
    </section>
  );
}
