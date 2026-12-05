import { Calendar } from 'lucide-react';
import { visitStatusLabel } from './recordData';
import { PRIORITY_REASON_LABELS, VISIT_TYPE_LABELS } from '../visits/visitData';

export function VisitAdminSection({ doctorName, insuranceCardNumber, isAbandoned, isPriority, priorityReason, roomName, transfers, visitCode, visitStatus, visitType }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#127e7a]" />
          <span>Thông tin hành chính lượt khám</span>
        </h3>

        {/* Trạng thái & Nhãn Bỏ khám AF-02 / BR-22 */}
        <div className="flex items-center gap-2">
          {isAbandoned ? (
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
              Bỏ khám – không có kết luận
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {visitStatusLabel(visitStatus)}
            </span>
          )}

          {isPriority && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
              Ưu tiên {priorityReason ? `(${PRIORITY_REASON_LABELS[priorityReason] ?? '—'})` : ''}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-400 block font-medium">Mã lượt khám:</span>
          <strong className="text-slate-800 text-sm font-mono">{visitCode}</strong>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Phòng khám tiếp nhận:</span>
          <strong className="text-slate-800">{roomName || '—'}</strong>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Bác sĩ phụ trách:</span>
          <strong className="text-slate-800">{doctorName || '—'}</strong>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Đối tượng khám:</span>
          <strong className="text-slate-800">
            {VISIT_TYPE_LABELS[visitType] ?? '—'}
            {insuranceCardNumber ? ` (BHYT: ${insuranceCardNumber})` : ''}
          </strong>
        </div>
      </div>

      {/* Lịch sử chuyển phòng (Transfers) */}
      {transfers && transfers.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-700 block mb-2">Lịch sử chuyển phòng khám:</span>
          <div className="space-y-1.5">
            {transfers.map((tr) => (
              <div key={tr.transferId} className="flex flex-wrap items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/60">
                <span className="font-semibold text-slate-800">{tr.fromRoomName} → {tr.toRoomName}</span>
                <span className="text-slate-400">•</span>
                <span>Lý do: {tr.reason || 'Không ghi nhận'}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-400 font-mono text-[11px]">
                  {tr.transferredAt ? new Date(tr.transferredAt).toLocaleString('vi-VN') : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
