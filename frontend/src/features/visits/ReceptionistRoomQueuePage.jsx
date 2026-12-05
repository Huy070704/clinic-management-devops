import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { RefreshCw } from 'lucide-react';
import defaultVisitApi from './visitApi';
import { AccountPageHeader } from '../../components/FormParts';
import { COUNT_COLUMNS, REFRESH_MS, formatTime, groupByDepartment, loadErrorMessage, roomTotal, PAGE_SIZE } from './visitData';
import ROUTES, { roomQueuePath } from '../../routes/routes';
import { MSG102 } from './useVisitForm';
import { ListPagination } from '../../components/ListPagination';
import { RoomDetail, UnavailableRoom } from './RoomDetail';

// UC-42: trang tinh trang hang doi cac phong kham, nhom theo khoa
export default function ReceptionistRoomQueuePage({ visitApi = defaultVisitApi }) {
    // 1 trang phong tu server (20 phong), tong so phong va so phong tiep nhan duoc
    const [rooms, setRooms] = useState([]);
    const [roomCount, setRoomCount] = useState(0);
    const [receivableRooms, setReceivableRooms] = useState(0);
    const [roomPage, setRoomPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [lastUpdated, setLastUpdated] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    // phong dang chon nam tren link /receptionist/room-queue/{roomId}
    const { roomId: selectedRoomId } = useParams();
    const navigate = useNavigate();
    const backToOverview = () => navigate(ROUTES.RECEPTIONIST.ROOM_QUEUE);
    const [refreshKey, setRefreshKey] = useState(0);

    // tai so lieu hang doi: 1 trang phong; mo phong tu link thi server chi tra phong do
    const fetchStatus = useCallback(async (signal) => {
        try {
            const result = await visitApi.getQueueStatusPage({
                roomId: selectedRoomId,
                page: selectedRoomId ? 0 : roomPage - 1,
                size: PAGE_SIZE,
            }, signal);
            setRooms(Array.isArray(result?.rooms?.content) ? result.rooms.content : []);
            setRoomCount(result?.rooms?.page?.totalElements ?? 0);
            setReceivableRooms(result?.receivableRooms ?? 0);
            setLoadError('');
            setLastUpdated(new Date());
        } catch (error) {
            if (error?.name !== 'AbortError') setLoadError(loadErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }, [visitApi, selectedRoomId, roomPage]);

    // bam Lam moi
    const refreshNow = async () => {
        if (refreshing) return;
        setRefreshing(true);
        setRefreshKey((key) => key + 1);
        await fetchStatus();
        setRefreshing(false);
    };

    useEffect(() => {
        const controller = new AbortController();
        const first = window.setTimeout(() => void fetchStatus(controller.signal), 0);
        const timer = window.setInterval(() => {
            setRefreshKey((key) => key + 1);
            void fetchStatus(controller.signal);
        }, REFRESH_MS);
        return () => {
            controller.abort();
            window.clearTimeout(first);
            window.clearInterval(timer);
        };
    }, [fetchStatus]);

    // trang phong dang xem, nhom theo khoa (tieu de khoa giu lai cho cac phong tren trang)
    const pageGroups = groupByDepartment(rooms);
    const roomPageCount = Math.max(1, Math.ceil(roomCount / PAGE_SIZE));
    if (!loading && !selectedRoomId && roomPage > roomPageCount) setRoomPage(roomPageCount);
    const pagedRooms = {
        page: roomPage, setPage: setRoomPage, pageCount: roomPageCount, pageSize: PAGE_SIZE, total: roomCount,
    };
    const noRoomCanReceive = !loading && lastUpdated !== null && receivableRooms === 0;
    const selectedRoom = rooms.find((room) => room.roomId === selectedRoomId) ?? null;

    return (
        <div className="mx-auto max-w-[1400px] space-y-4 pb-8 text-slate-800">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <AccountPageHeader
                    title="Tình trạng hàng đợi phòng khám"
                    description="Các phòng khám đang có bác sĩ trực và số bệnh nhân của từng phòng tại thời điểm hiện tại, nhóm theo khoa. Chọn một phòng để xem danh sách chờ."
                    crumbs={[{ label: 'Hàng đợi phòng khám' }]}
                    onHome={() => navigate(ROUTES.RECEPTIONIST.OVERVIEW)}
                />
                <button type="button" disabled={refreshing || loading} onClick={() => void refreshNow()} className="flex cursor-pointer items-center gap-2 rounded-lg border border-teal-300 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50">
                    <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                    {refreshing ? 'Đang tải…' : 'Tải lại'}
                </button>
            </header>

            {noRoomCanReceive && !loadError && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{MSG102}</p>
            )}

            {selectedRoom ? (
                <RoomDetail room={selectedRoom} visitApi={visitApi} refreshKey={refreshKey} onBack={backToOverview} />
            ) : selectedRoomId ? (
                loading ? (
                    <div className="flex min-h-48 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 shadow-sm">
                        Đang tải hàng đợi của phòng…
                    </div>
                ) : (
                    // phong tren link khong (con) trong danh sach
                    <UnavailableRoom roomId={selectedRoomId} visitApi={visitApi} onBack={backToOverview} />
                )
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    {loadError && (
                        <p role="alert" className="border-b border-rose-100 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                            {loadError}
                            {lastUpdated && ` Số liệu bên dưới là lần cập nhật lúc ${formatTime(lastUpdated)}.`}
                        </p>
                    )}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 bg-[#f2f8f7] text-xs text-slate-600">
                                    <th scope="col" className="px-4 py-3 font-bold">Phòng khám</th>
                                    {COUNT_COLUMNS.map(([key, label]) => (
                                        <th key={key} scope="col" className="px-4 py-3 text-right font-bold">{label}</th>
                                    ))}
                                    <th scope="col" className="px-4 py-3 text-right font-bold text-slate-800">Bác sĩ còn phải khám</th>
                                </tr>
                            </thead>
                            {pageGroups.map((group) => (
                                <tbody key={group.name}>
                                    <tr className="border-b border-slate-200 bg-slate-50">
                                        <th scope="colgroup" colSpan={COUNT_COLUMNS.length + 2} className="px-4 py-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                                            {group.name}
                                        </th>
                                    </tr>
                                    {group.rooms.map((room) => {
                                        const total = roomTotal(room);
                                        return (
                                            <tr
                                                key={room.roomId}
                                                // bam ca dong (hoac Enter) de mo phong
                                                onClick={() => navigate(roomQueuePath(room.roomId))}
                                                onKeyDown={(event) => {
                                                    if (event.key === 'Enter') navigate(roomQueuePath(room.roomId));
                                                }}
                                                tabIndex={0}
                                                aria-label={`Xem hàng đợi ${room.roomName || room.roomCode}`}
                                                className={`cursor-pointer border-b border-slate-100 hover:bg-teal-50/60 focus-visible:bg-teal-50/60 focus-visible:outline-none ${room.hasDoctor ? '' : 'bg-slate-50 opacity-60'}`}
                                            >
                                                <td className="px-4 py-3">
                                                    <span className="font-semibold text-slate-800">{room.roomName || room.roomCode}</span>
                                                    <p className="text-xs text-slate-500">{[room.roomCode, room.location].filter(Boolean).join(' · ')}</p>
                                                    <p className="text-xs text-slate-500">
                                                        {room.hasDoctor ? `Bác sĩ trực: ${room.doctorNames.join(', ')}` : 'Chưa có bác sĩ'}
                                                    </p>
                                                </td>
                                                {COUNT_COLUMNS.map(([key, , className]) => (
                                                    <td key={key} className={`px-4 py-3 text-right text-base font-bold tabular-nums ${room[key] > 0 ? className : 'text-slate-300'}`}>{room[key] ?? 0}</td>
                                                ))}
                                                <td className={`px-4 py-3 text-right text-base font-extrabold tabular-nums ${total > 0 ? 'text-slate-900' : 'text-slate-300'}`}>{total}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            ))}
                        </table>
                        <ListPagination paged={pagedRooms} label="Phân trang danh sách phòng" />
                        {/* EF-01 shows only MSG102 above the table; the table itself stays empty. */}
                        {rooms.length === 0 && (loading || (loadError && !lastUpdated)) && (
                            <div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">
                                <h3 className="text-sm font-bold">
                                    {loading ? 'Đang tải tình trạng hàng đợi…' : 'Chưa tải được dữ liệu'}
                                </h3>
                            </div>
                        )}
                    </div>
                    <p className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-400">
                        Tự động cập nhật mỗi 10 giây · Cập nhật lần cuối: {formatTime(lastUpdated)}
                    </p>
                </div>
            )}
        </div>
    );
}
