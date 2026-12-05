import { Search } from 'lucide-react';
import { AUDIT_ACTION_LABELS, auditEntityLabel, AUDIT_OUTCOME_LABELS } from './auditLogData';

const INPUT_CLASS =
  'px-3 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#127e7a]';

export function AuditLogFilter({ action, changeFilter, entityType, entityTypes, fromDate, handleResetFilters, handleSearchSubmit, hasFilter, keyword, outcome, rangeInvalid, setAction, setEntityType, setFromDate, setKeyword, setOutcome, setToDate, toDate }) {
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
      <form onSubmit={handleSearchSubmit} noValidate className="flex flex-wrap items-end gap-3">
        <div className="relative min-w-[240px] flex-1">
          <label htmlFor="audit-keyword" className="sr-only">Từ khóa</label>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="audit-keyword"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên đăng nhập, họ tên người thực hiện, số vào viện hoặc mã..."
            className={`w-full pl-9 ${INPUT_CLASS}`}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="audit-action" className="text-[11px] text-slate-500">Hành động</label>
          <select id="audit-action" value={action} onChange={changeFilter(setAction)} className={INPUT_CLASS}>
            <option value="">Tất cả</option>
            {Object.entries(AUDIT_ACTION_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="audit-entity" className="text-[11px] text-slate-500">Đối tượng</label>
          <select id="audit-entity" value={entityType} onChange={changeFilter(setEntityType)} className={INPUT_CLASS}>
            <option value="">Tất cả</option>
            {entityTypes.map((type) => (
              <option key={type} value={type}>{auditEntityLabel(type)}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="audit-outcome" className="text-[11px] text-slate-500">Kết quả</label>
          <select id="audit-outcome" value={outcome} onChange={changeFilter(setOutcome)} className={INPUT_CLASS}>
            <option value="">Tất cả</option>
            {Object.entries(AUDIT_OUTCOME_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="audit-from" className="text-[11px] text-slate-500">Từ ngày</label>
          <input id="audit-from" type="date" value={fromDate} onChange={changeFilter(setFromDate)} className={INPUT_CLASS} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="audit-to" className="text-[11px] text-slate-500">Đến ngày</label>
          <input id="audit-to" type="date" value={toDate} onChange={changeFilter(setToDate)} className={INPUT_CLASS} />
        </div>

        <button type="submit" className="rounded-xl bg-[#127e7a] px-4 py-2 text-xs font-bold text-white hover:bg-[#0e6360] cursor-pointer">
          Tìm kiếm
        </button>
        {hasFilter && (
          <button type="button" onClick={handleResetFilters} className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer">
            Xóa lọc
          </button>
        )}
      </form>
      {rangeInvalid && (
        <p role="alert" className="text-xs text-rose-600">Từ ngày không được sau đến ngày.</p>
      )}
    </div>
  );
}
