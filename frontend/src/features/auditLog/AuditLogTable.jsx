import { RefreshCw, AlertCircle, ScrollText, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatAuditTime, auditEntityLabel, AUDIT_OUTCOME_LABELS, AUDIT_ACTION_TONES, AUDIT_ACTION_LABELS } from './auditLogData';
import { PAGE_SIZE_OPTIONS, ROLE_LABELS } from '../accounts/accountData';
import { actorText } from './auditLogData';
import { ActionBadge } from './ActionBadge';

export function AuditLogTable({ error, fetchLogs, loading, logs, page, pageSize, setPage, setPageSize, setSelectedId, totalElements, totalPages }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      {loading ? (
        <div className="flex flex-col items-center justify-center space-y-2 py-20 text-slate-400">
          <RefreshCw className="h-8 w-8 animate-spin text-[#127e7a]" />
          <span className="text-xs">Đang tải nhật ký...</span>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center space-y-2 py-16 text-rose-500">
          <AlertCircle className="h-8 w-8" />
          <span className="text-sm font-semibold">{error}</span>
          <button type="button" onClick={() => fetchLogs()} className="mt-2 rounded-lg bg-[#127e7a] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
            Thử lại
          </button>
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center space-y-2 py-20 text-slate-400">
          <ScrollText className="h-10 w-10 stroke-1" />
          <span className="text-sm font-medium">Không có nhật ký nào khớp với điều kiện tìm kiếm.</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Người thực hiện</th>
                <th className="px-4 py-3">Hành động</th>
                <th className="px-4 py-3">Đối tượng</th>
                <th className="px-4 py-3">Số vào viện</th>
                <th className="px-4 py-3">Kết quả</th>
                <th className="px-4 py-3 text-center">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {logs.map((item) => {
                const actor = actorText(item);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-medium">{formatAuditTime(item.occurredAt)}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{actor.name}</div>
                      <div className="text-[11px] text-slate-500">{actor.sub}</div>
                    </td>
                    <td className="px-4 py-3"><ActionBadge action={item.action} /></td>
                    <td className="px-4 py-3">
                      <div>{auditEntityLabel(item.entityType)}</div>
                      {item.changedFields?.length > 0 && (
                        <div className="text-[11px] text-slate-500">Thay đổi: {item.changedFields.join(', ')}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono">{item.sovaovien || '—'}</td>
                    <td className={`px-4 py-3 ${item.outcome === 'FAILURE' ? 'font-semibold text-rose-600' : ''}`}>
                      {AUDIT_OUTCOME_LABELS[item.outcome] || item.outcome}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#127e7a] hover:bg-[#127e7a]/5 cursor-pointer"
                      >
                        Xem
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && logs.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>Tổng <strong>{totalElements}</strong> dòng nhật ký</span>
            <label htmlFor="audit-page-size" className="text-slate-400">• Số dòng/trang</label>
            <select
              id="audit-page-size"
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1"
            >
              {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Trang trước"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="rounded-lg border border-slate-200 bg-white p-1.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>Trang <strong>{page + 1}</strong> / <strong>{Math.max(totalPages, 1)}</strong></span>
            <button
              type="button"
              aria-label="Trang sau"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= totalPages - 1}
              className="rounded-lg border border-slate-200 bg-white p-1.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
