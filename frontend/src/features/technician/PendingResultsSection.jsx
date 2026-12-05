import { Microscope, ArrowRight } from 'lucide-react';
import { PatientMeta, DoctorLine } from './QueuePatientParts';

export function PendingResultsSection({ groupedPendingResults, loadingDashboard, navigate, resultsToEnter }) {
  return (
    <section aria-labelledby="pending-results-title" className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center font-bold">
              <Microscope className="w-4 h-4" />
            </div>
            <div>
              <h2 id="pending-results-title" className="text-sm font-extrabold text-slate-900">Kết quả đang chờ nhập / Bản nháp</h2>
              <p className="text-[11px] text-slate-500">Dịch vụ đã thực hiện, chưa gửi kết quả</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate('/technician/results')} className="inline-flex items-center gap-1 text-xs font-bold text-[#0d9488] hover:text-[#0f766e] transition-colors cursor-pointer group">
            <span>Xem tất cả ({resultsToEnter})</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {loadingDashboard ? (
          <p className="py-6 text-center text-xs text-slate-400">Đang tải danh sách kết quả…</p>
        ) : groupedPendingResults.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">Không có kết quả nào đang chờ nhập.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {groupedPendingResults.slice(0, 5).map((item) => {
              const hasMultiple = item.services && item.services.length > 1;
              const mainService = item.services?.[0] || item;
              const isOverdue = item.anyOverdue || (item.completedMinutesAgo >= 30);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => navigate('/technician/results')}
                    className="w-full text-left py-3 px-2.5 rounded-xl hover:bg-slate-50/90 transition-all cursor-pointer group space-y-1.5"
                    title="Mở danh sách nhập kết quả"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 group-hover:text-[#0d9488] transition-colors truncate">
                          {item.patientName}
                        </span>
                        <PatientMeta item={item} />
                        {item.isAllDraft ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 shrink-0">Bản nháp</span>
                        ) : item.hasDraft ? (
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 shrink-0"
                            title={`${item.draftCount}/${item.totalCount} dịch vụ đã lưu nháp`}
                          >
                            {`Bản nháp (${item.draftCount}/${item.totalCount})`}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">Chưa nhập</span>
                        )}
                        {isOverdue && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">&gt;30p</span>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {item.completedAtTime && (
                          <span className="text-[11px] font-semibold text-slate-700">Xong lúc {item.completedAtTime}</span>
                        )}
                        <span className="text-[10px] text-slate-400 block">Chờ gửi {item.completedMinutesAgo}p</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-slate-800 font-medium truncate">{mainService.serviceName}</span>
                        {hasMultiple && (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200/90 whitespace-nowrap shadow-2xs cursor-help"
                            title={item.services.slice(1).map((s) => s.serviceName).join(', ')}
                          >
                            +{item.services.length - 1} dịch vụ khác
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0">{item.baseOrderCode || item.orderCode}</span>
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
