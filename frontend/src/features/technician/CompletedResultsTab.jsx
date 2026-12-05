import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { ChevronDown, Eye, FileText, Loader2, Printer, RotateCcw, Search } from 'lucide-react';
import { ListPagination } from '../../components/ListPagination';
import { useServerPage } from '../../hooks/useServerPage';
import { technicianApi } from './technicianApi';
import { PRINT_OWNER_ONLY, formatSubmittedAt, groupCompletedResults, performerLabel, quickRange } from './technicianData';

const SELECT_CLASS =
  'w-full h-10 px-3 pr-8 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer appearance-none';
const DATE_CLASS =
  'h-10 px-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500';
const RANGES = [
  { kind: 'TODAY', label: 'Hôm nay' },
  { kind: 'LAST_7_DAYS', label: '7 ngày qua' },
  { kind: 'CUSTOM', label: 'Chọn ngày' },
];

const loadError = () => 'Không thể tải danh sách kết quả đã hoàn thành.';

/**
 * UC-67, UC-68 tab "Đã hoàn thành": các ca đã gửi kết quả của phòng đang chọn.
 * Mọi KTV trong phòng xem được (chỉ đọc); chỉ người thực hiện được in lại bản sao (UC-68 EF-02).
 */
export function CompletedResultsTab({ roomId, api = technicianApi, initialFilters = null }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(() => initialFilters?.searchQuery ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(() => initialFilters?.searchQuery ?? '');
  const [rangeKind, setRangeKind] = useState(() => initialFilters?.rangeKind ?? 'TODAY');
  const [custom, setCustom] = useState(() => initialFilters?.custom ?? quickRange('TODAY'));
  const [doctorRoom, setDoctorRoom] = useState(() => initialFilters?.doctorRoom ?? 'ALL');
  const [performerId, setPerformerId] = useState(() => initialFilters?.performerId ?? 'ALL');
  const [options, setOptions] = useState({ performers: [], doctorRooms: [] });

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const range = rangeKind === 'CUSTOM' ? custom : quickRange(rangeKind);
  const rangeError = rangeKind === 'CUSTOM' && (!custom.fromDate || !custom.toDate)
    ? 'Vui lòng chọn đủ Từ ngày và Đến ngày.'
    : rangeKind === 'CUSTOM' && custom.fromDate > custom.toDate
      ? 'Từ ngày không được sau Đến ngày.'
      : '';

  const filters = useMemo(
    () => ({ roomId, search: debouncedSearch, fromDate: range.fromDate, toDate: range.toDate, doctorRoom, performerId }),
    [roomId, debouncedSearch, range.fromDate, range.toDate, doctorRoom, performerId],
  );

  // backend tra ve trang ket qua + danh sach KTV / phong kham de do vao bo loc
  const fetcher = useCallback(async (params, signal) => {
    const data = await api.getCompletedResults(params, signal);
    setOptions({
      performers: Array.isArray(data?.performers) ? data.performers : [],
      doctorRooms: Array.isArray(data?.doctorRooms) ? data.doctorRooms : [],
    });
    return data?.results;
  }, [api]);

  const table = useServerPage(fetcher, filters, {
    enabled: Boolean(roomId) && !rangeError,
    initialPage: initialFilters?.page ?? 1,
    toMessage: loadError,
  });
  const groupedRows = useMemo(() => groupCompletedResults(table.rows), [table.rows]);

  const filtered = Boolean(debouncedSearch) || rangeKind !== 'TODAY' || doctorRoom !== 'ALL' || performerId !== 'ALL';
  const reset = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setRangeKind('TODAY');
    setCustom(quickRange('TODAY'));
    setDoctorRoom('ALL');
    setPerformerId('ALL');
  };

  const returnState = {
    tab: 'COMPLETED',
    completedFilters: {
      searchQuery,
      rangeKind,
      custom,
      doctorRoom,
      performerId,
      page: table.page,
    },
  };
  const view = (row) => navigate(`/technician/results/${row.viewServiceId || row.id}`, { state: returnState });
  const reprint = (row) =>
    navigate(`/technician/results/${row.printableServiceId || row.id}`, { state: { ...returnState, reprint: true } });

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="relative flex-1 lg:max-w-xl">
            <label htmlFor="completed-search" className="sr-only">Tìm kiếm kết quả đã hoàn thành</label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="completed-search"
              type="text"
              value={searchQuery}
              maxLength={100}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo Mã BN, Mã phiếu, Họ tên, CCCD, BHYT hoặc Tên dịch vụ..."
              className="w-full h-10 pl-10 pr-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
            />
          </div>

          <div className="relative min-w-[200px]">
            <label htmlFor="completed-doctor-room" className="sr-only">Phòng khám chỉ định</label>
            <select id="completed-doctor-room" value={doctorRoom} onChange={(e) => setDoctorRoom(e.target.value)} className={SELECT_CLASS}>
              <option value="ALL">Tất cả phòng khám</option>
              {options.doctorRooms.map((room) => (
                <option key={room} value={room}>{room}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative min-w-[200px]">
            <label htmlFor="completed-performer" className="sr-only">KTV thực hiện</label>
            <select id="completed-performer" value={performerId} onChange={(e) => setPerformerId(e.target.value)} className={SELECT_CLASS}>
              <option value="ALL">Tất cả KTV trong phòng</option>
              {options.performers.map((performer) => (
                <option key={performer.id} value={performer.id}>{performerLabel(performer)}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={reset}
            className="h-10 px-4 inline-flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-2xs shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Đặt lại</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-h-10">
          <span className="text-xs font-semibold text-slate-500">Thời gian gửi KQ:</span>
          <div role="group" aria-label="Khoảng thời gian" className="inline-flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            {RANGES.map(({ kind, label }) => (
              <button
                key={kind}
                type="button"
                aria-pressed={rangeKind === kind}
                onClick={() => setRangeKind(kind)}
                className={`h-8 px-3.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                  rangeKind === kind
                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                    : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {rangeKind === 'CUSTOM' && (
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="completed-from" className="text-xs text-slate-500">Từ ngày</label>
              <input
                id="completed-from"
                type="date"
                value={custom.fromDate}
                onChange={(e) => setCustom((prev) => ({ ...prev, fromDate: e.target.value }))}
                className={DATE_CLASS}
              />
              <label htmlFor="completed-to" className="text-xs text-slate-500">Đến ngày</label>
              <input
                id="completed-to"
                type="date"
                value={custom.toDate}
                onChange={(e) => setCustom((prev) => ({ ...prev, toDate: e.target.value }))}
                className={DATE_CLASS}
              />
            </div>
          )}
          {rangeError && <p role="alert" className="text-xs text-rose-600">{rangeError}</p>}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/90 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-2.5 px-3 whitespace-nowrap">Mã phiếu / Mã BN</th>
                <th className="py-2.5 px-2 whitespace-nowrap">Bệnh nhân</th>
                <th className="py-2.5 px-2 min-w-[160px]">Dịch vụ</th>
                <th className="py-2.5 px-2 whitespace-nowrap">KTV thực hiện</th>
                <th className="py-2.5 px-2 text-center whitespace-nowrap">Thời gian gửi KQ</th>
                <th className="py-2.5 px-2 text-center whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {table.error ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center">
                    <p role="alert" className="text-sm font-semibold text-rose-600">{table.error}</p>
                  </td>
                </tr>
              ) : table.loading && table.rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-7 h-7 text-teal-600 animate-spin" />
                      <p className="text-sm font-semibold text-slate-600">Đang tải danh sách kết quả đã hoàn thành...</p>
                    </div>
                  </td>
                </tr>
              ) : table.rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-semibold text-slate-600">Chưa có ca nào đã hoàn thành trong khoảng thời gian này.</p>
                      {filtered && (
                        <p className="text-xs text-slate-400">Không tìm thấy ca phù hợp với bộ lọc hiện tại. Bấm &quot;Đặt lại&quot; để xem ca hôm nay.</p>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                groupedRows.map((row) => {
                  const hasMultiple = row.services && row.services.length > 1;
                  return (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-800">{row.displayOrderCode}</div>
                      <div className="text-[10.5px] text-slate-500 font-mono mt-0.5">{row.patientId}</div>
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{row.patientName}</div>
                      <div className="text-[10.5px] text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                        <span>{row.birthYear ?? '—'} • {row.gender}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                            row.insuranceType === 'BHYT'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                              : 'bg-slate-100 text-slate-700 border-slate-200/80'
                          }`}
                        >
                          {row.insuranceType}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-900 line-clamp-1" title={row.services?.[0]?.serviceName || row.serviceName}>
                          {row.services?.[0]?.serviceName || row.serviceName}
                        </span>
                        {hasMultiple && (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-teal-50 text-teal-700 border border-teal-200/90 whitespace-nowrap shadow-2xs cursor-help"
                            title={row.services.slice(1).map((s) => s.serviceName).join(', ')}
                          >
                            +{row.services.length - 1} dịch vụ khác
                          </span>
                        )}
                      </div>
                      {row.doctorRoom && <div className="text-[10.5px] text-slate-500 mt-0.5">{row.doctorRoom}</div>}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap font-semibold text-slate-700">{row.performerName}</td>
                    <td className="py-2.5 px-2 whitespace-nowrap text-center font-mono font-bold text-slate-800">
                      {formatSubmittedAt(row.submittedAt)}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => view(row)}
                          aria-label={`Xem kết quả ${row.displayOrderCode}`}
                          className="h-7 px-2.5 rounded-xl font-bold text-[10.5px] bg-[#e6f5f3] hover:bg-[#d8efec] text-[#127e7a] border border-teal-200/80 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem kết quả</span>
                        </button>
                        {/* nut bi khoa khong nhan hover: tooltip dat o the boc ngoai */}
                        <span title={row.canPrint ? undefined : PRINT_OWNER_ONLY} className="inline-flex">
                          <button
                            type="button"
                            onClick={() => reprint(row)}
                            disabled={!row.canPrint}
                            aria-label={`In lại (bản sao) ${row.displayOrderCode}`}
                            aria-description={row.canPrint ? undefined : PRINT_OWNER_ONLY}
                            className="h-7 px-2.5 rounded-xl font-bold text-[10.5px] bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>In lại (bản sao)</span>
                          </button>
                        </span>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <ListPagination paged={table} label="Phân trang kết quả đã hoàn thành" />
      </div>
    </div>
  );
}

export default CompletedResultsTab;
