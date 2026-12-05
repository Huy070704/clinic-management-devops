import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { VISIT_STATUS_LABELS, REFRESH_MS, COUNT_COLUMNS, loadErrorMessage, roomQueueErrorMessage, formatTime, formatRegistrationTime, roomTotal, PAGE_SIZE } from './visitData';
import { MSG92 } from '../services/useServiceForm';
import { msg56 as msg53 } from './useVisitForm';

// thanh phan trang duoi danh sach cho
function Pagination({ page, pageCount, total, onChange }) {
    const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
    const to = Math.min(page * PAGE_SIZE, total);
    const pageButton = 'flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-full px-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40';
    return (
        <nav aria-label="Phân trang danh sách chờ" className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>Hiển thị {from} – {to} / {total}</span>
            <div className="flex items-center gap-1">
                <button type="button" aria-label="Trang trước" disabled={page === 1} onClick={() => onChange(page - 1)} className={`${pageButton} text-slate-600 hover:bg-slate-100`}>
                    <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                </button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                    <button
                        key={number}
                        type="button"
                        aria-label={`Trang ${number}`}
                        aria-current={number === page ? 'page' : undefined}
                        onClick={() => onChange(number)}
                        className={`${pageButton} ${number === page ? 'border border-teal-600 text-teal-700' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                        {number}
                    </button>
                ))}
                <button type="button" aria-label="Trang sau" disabled={page === pageCount} onClick={() => onChange(page + 1)} className={`${pageButton} text-slate-600 hover:bg-slate-100`}>
                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                </button>
            </div>
        </nav>
    );
}

// phong tren link khong co trong danh sach: hoi backend ly do (MSG39 / MSG53)
export function UnavailableRoom({ roomId, visitApi, onBack }) {
    const [message, setMessage] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        visitApi.getQueuePage({ roomId, size: 1 }, controller.signal)
            // phong vua mo lai: lan lam moi sau se hien, tam thoi bao MSG53
            .then(() => setMessage(msg53()))
            .catch((failure) => {
                if (failure?.name !== 'AbortError') setMessage(roomQueueErrorMessage(failure));
            });
        return () => controller.abort();
    }, [visitApi, roomId]);

    return (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 text-center shadow-sm">
            <p role={message ? 'alert' : undefined} className="text-sm font-semibold text-slate-700">
                {message || 'Đang tải hàng đợi của phòng…'}
            </p>
            <button type="button" onClick={onBack} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <ArrowLeft className="h-4 w-4" />
                Quay lại
            </button>
        </div>
    );
}

// danh sach cho kham cua 1 phong: phan trang o server, moi lan chi nhan 20 benh nhan dang xem
export function RoomDetail({ room, visitApi, refreshKey, onBack }) {
    const [visits, setVisits] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    // tu lam moi 10 giay; danh sach ngan lai ma dang o trang qua cuoi thi lui ve trang cuoi
    if (!loading && page > pageCount) setPage(pageCount);

    useEffect(() => {
        const controller = new AbortController();
        visitApi.getQueuePage({ roomId: room.roomId, page: page - 1, size: PAGE_SIZE }, controller.signal)
            .then((result) => {
                setVisits(Array.isArray(result?.content) ? result.content : []);
                setTotal(result?.page?.totalElements ?? 0);
                setError('');
            })
            .catch((failure) => {
                if (failure?.name !== 'AbortError') setError(roomQueueErrorMessage(failure));
            })
            .finally(() => setLoading(false));
        return () => controller.abort();
    }, [visitApi, room.roomId, refreshKey, page]);

    return (
        <section aria-label={`Hàng đợi ${room.roomName || room.roomCode}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                <div>
                    <h2 className="text-base font-bold text-slate-800">{room.roomName || room.roomCode}</h2>
                    <p className="text-xs text-slate-500">
                        {[room.roomCode, room.location, room.departmentName].filter(Boolean).join(' · ')}
                    </p>
                    <p className="text-xs text-slate-500">
                        Bác sĩ trực: {room.doctorNames?.length ? room.doctorNames.join(', ') : 'Chưa có bác sĩ'}
                    </p>
                </div>
                <button type="button" onClick={onBack} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại
                </button>
            </div>
            {error && (
                <p role="alert" className="border-b border-rose-100 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">{error}</p>
            )}
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead>
                        <tr className="border-b border-slate-200 bg-[#f2f8f7] text-xs text-slate-600">
                            <th scope="col" className="px-4 py-3 font-bold">STT</th>
                            <th scope="col" className="px-4 py-3 font-bold">Bệnh nhân</th>
                            <th scope="col" className="px-4 py-3 font-bold">Ưu tiên</th>
                            <th scope="col" className="px-4 py-3 font-bold">Giờ đăng ký</th>
                            <th scope="col" className="px-4 py-3 font-bold">Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visits.map((visit) => (
                            <tr key={visit.id} className="border-b border-slate-100">
                                <td className="px-4 py-3 text-base font-bold tabular-nums">{visit.queueNumber}</td>
                                <td className="px-4 py-3">
                                    <p className="font-semibold text-slate-800">{visit.patientName}</p>
                                    <p className="text-xs text-slate-500">{visit.patientCode}</p>
                                </td>
                                <td className="px-4 py-3">
                                    {visit.isPriority
                                        ? <span className="rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">Ưu tiên</span>
                                        : <span className="text-slate-300">—</span>}
                                </td>
                                <td className="px-4 py-3 tabular-nums">{formatRegistrationTime(visit.thoigianvaovien)}</td>
                                <td className="px-4 py-3">
                                    {visit.isSkipped ? 'Bỏ lượt' : VISIT_STATUS_LABELS[visit.status] ?? visit.status}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {total === 0 && (
                    <p className="px-6 py-10 text-center text-sm text-slate-500">
                        {loading ? 'Đang tải danh sách chờ…' : MSG92 /* AF-02 */}
                    </p>
                )}
            </div>
            {total > 0 && (
                <Pagination page={page} pageCount={pageCount} total={total} onChange={setPage} />
            )}
        </section>
    );
}
