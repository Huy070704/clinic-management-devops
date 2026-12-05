import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { auditLogApi } from './auditLogApi';
import { AUDIT_OUTCOME_LABELS, auditEntityLabel, formatAuditTime, parseJson, showValue, actorText } from './auditLogData';
import { ActionBadge } from './ActionBadge';

/** UC-78: one entry with its old and new values. */
export function AuditLogDetailModal({ logId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    auditLogApi.getDetail(logId, controller.signal)
      .then(setDetail)
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setError(err?.status === 404
          ? 'Không tìm thấy dòng nhật ký này.'
          : 'Không thể tải chi tiết nhật ký. Vui lòng thử lại.');
      });
    return () => controller.abort();
  }, [logId]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const oldValues = parseJson(detail?.oldValue);
  const newValues = parseJson(detail?.newValue);
  const changed = new Set(detail?.changedFields || []);
  const fields = [...new Set([...Object.keys(oldValues || {}), ...Object.keys(newValues || {})])];
  const actor = detail ? actorText(detail) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-detail-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 id="audit-detail-title" className="text-base font-bold text-slate-900">Chi tiết nhật ký</h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-5 py-4 text-xs text-slate-700">
          {error ? (
            <p role="alert" className="text-rose-600">{error}</p>
          ) : !detail ? (
            <p className="text-slate-400">Đang tải chi tiết...</p>
          ) : (
            <>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                <div><dt className="text-slate-400">Thời gian</dt><dd className="font-medium">{formatAuditTime(detail.occurredAt)}</dd></div>
                <div><dt className="text-slate-400">Người thực hiện</dt><dd className="font-medium">{actor.name}<span className="block text-[11px] font-normal text-slate-500">{actor.sub}</span></dd></div>
                <div><dt className="text-slate-400">Hành động</dt><dd><ActionBadge action={detail.action} /></dd></div>
                <div><dt className="text-slate-400">Kết quả</dt><dd className={detail.outcome === 'FAILURE' ? 'font-semibold text-rose-600' : 'font-medium'}>{AUDIT_OUTCOME_LABELS[detail.outcome] || detail.outcome}</dd></div>
                <div><dt className="text-slate-400">Đối tượng</dt><dd className="font-medium">{auditEntityLabel(detail.entityType)}<span className="block break-all font-mono text-[11px] font-normal text-slate-500">{detail.entityId || '—'}</span></dd></div>
                <div><dt className="text-slate-400">Số vào viện</dt><dd className="font-mono">{detail.sovaovien || '—'}</dd></div>
                <div><dt className="text-slate-400">Địa chỉ IP</dt><dd className="font-mono">{detail.ipAddress || '—'}</dd></div>
                <div><dt className="text-slate-400">Mã yêu cầu</dt><dd className="break-all font-mono">{detail.correlationId || '—'}</dd></div>
              </dl>

              <div>
                <h3 className="mb-2 text-sm font-bold text-slate-900">Dữ liệu ghi nhận</h3>
                {fields.length === 0 ? (
                  <p className="text-slate-400">Không có dữ liệu chi tiết.</p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          <th className="px-3 py-2">Trường</th>
                          <th className="px-3 py-2">Giá trị cũ</th>
                          <th className="px-3 py-2">Giá trị mới</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {fields.map((field) => (
                          <tr key={field} className={changed.has(field) ? 'bg-amber-50/60' : undefined}>
                            <td className="px-3 py-2 font-mono font-semibold">{field}</td>
                            <td className="break-all px-3 py-2 text-slate-500">{showValue(oldValues?.[field])}</td>
                            <td className="break-all px-3 py-2">{showValue(newValues?.[field])}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
