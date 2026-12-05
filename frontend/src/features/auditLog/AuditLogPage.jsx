import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ScrollText } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { auditLogApi } from './auditLogApi';
import { AuditLogTable } from './AuditLogTable';
import { AuditLogFilter } from './AuditLogFilter';
import { AuditLogDetailModal } from './AuditLogDetailModal';

/** UC-78 View Audit Log. */
export function AuditLogPage({ currentAdmin, onLogout, onChangePassword }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [entityTypes, setEntityTypes] = useState([]);

  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [outcome, setOutcome] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  const rangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const fetchLogs = useCallback(async (signal) => {
    if (rangeInvalid) return;
    setLoading(true);
    setError(null);
    try {
      const result = await auditLogApi.search({
        keyword: searchKeyword,
        action,
        entityType,
        outcome,
        from: fromDate,
        to: toDate,
        page,
        size: pageSize,
      }, signal);
      setLogs(result?.content || []);
      setTotalPages(result?.page?.totalPages || 0);
      setTotalElements(result?.page?.totalElements || 0);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError('Không thể tải nhật ký hệ thống. Vui lòng thử lại.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [rangeInvalid, searchKeyword, action, entityType, outcome, fromDate, toDate, page, pageSize]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => fetchLogs(controller.signal), 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchLogs]);

  useEffect(() => {
    const controller = new AbortController();
    auditLogApi.listEntityTypes(controller.signal)
      .then((types) => setEntityTypes(types || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(0);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    setSearchKeyword(keyword);
  };

  const handleResetFilters = () => {
    setKeyword('');
    setSearchKeyword('');
    setAction('');
    setEntityType('');
    setOutcome('');
    setFromDate('');
    setToDate('');
    setPage(0);
  };

  const hasFilter = searchKeyword || action || entityType || outcome || fromDate || toDate;
  const closeDetail = useCallback(() => setSelectedId(null), []);

  return (
    <AdminLayout
      currentAdmin={currentAdmin}
      onLogout={onLogout}
      onChangePassword={onChangePassword}
      activeKey="audit"
    >
      <div className="space-y-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#127e7a]/10 text-[#127e7a]">
              <ScrollText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">Nhật ký hệ thống</h1>
              <p className="text-xs text-slate-500">Ai đã làm gì, lúc nào, trên dữ liệu nào. Nhật ký chỉ xem, không sửa hay xóa được.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchLogs()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
        </div>

        <AuditLogFilter
          action={action}
          changeFilter={changeFilter}
          entityType={entityType}
          entityTypes={entityTypes}
          fromDate={fromDate}
          handleResetFilters={handleResetFilters}
          handleSearchSubmit={handleSearchSubmit}
          hasFilter={hasFilter}
          keyword={keyword}
          outcome={outcome}
          rangeInvalid={rangeInvalid}
          setAction={setAction}
          setEntityType={setEntityType}
          setFromDate={setFromDate}
          setKeyword={setKeyword}
          setOutcome={setOutcome}
          setToDate={setToDate}
          toDate={toDate}
        />

        <AuditLogTable
          error={error}
          fetchLogs={fetchLogs}
          loading={loading}
          logs={logs}
          page={page}
          pageSize={pageSize}
          setPage={setPage}
          setPageSize={setPageSize}
          setSelectedId={setSelectedId}
          totalElements={totalElements}
          totalPages={totalPages}
        />

        {selectedId && <AuditLogDetailModal logId={selectedId} onClose={closeDetail} />}
      </div>
    </AdminLayout>
  );
}

export default AuditLogPage;
