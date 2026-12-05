import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, ChevronsLeft, ChevronsRight } from 'lucide-react';
import paymentApi from './paymentApi';
import { MSG, confirmErrorMessage, confirmedNoticeText, queueTicketVisitId as ticketVisitOf, PAYMENT_PAGE_SIZE, searchParams } from './paymentData';
import { QueueTicketDialog } from '../visits/QueueTicketDialog';
import { clinicToday } from '../visits/useVisitForm';
import { PaymentListQrModal } from './PaymentListQrModal';
import { PaymentListCashModal } from './PaymentListCashModal';
import { PaymentTable } from './PaymentTable';
import { PaymentFilterBar } from './PaymentFilterBar';

// tong so phieu server dem (Page cua /payments hoac PageResponse cua /payments/history)
function totalOf(res) {
    const page = res?.data ?? res;
    return page?.totalElements ?? page?.page?.totalElements ?? 0;
}

const PAGE_BUTTON_CLASS =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300';

// UC-70: trang quan ly / tim kiem phieu thu
export default function PaymentManagementPage() {
    const [payments, setPayments] = useState([]);
    // Phan trang: trang hien tai (dem tu 0) va tong so phieu khop bo loc
    const [pageNumber, setPageNumber] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [typeTab, setTypeTab] = useState('ALL'); // ALL, EXAMINATION_FEE, PARACLINICAL_FEE
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [searchError, setSearchError] = useState('');
    // 3 the thong ke: dem tren toan bo phieu (server dem), khong phu thuoc trang dang xem
    const [stats, setStats] = useState({ all: 0, pending: 0, paidToday: 0 });
    const [notice, setNotice] = useState('');
    // luot kham can in phieu so thu tu sau khi thu phi kham
    const [queueTicketVisitId, setQueueTicketVisitId] = useState(null);

    // Modal state
    const [cashModalPayment, setCashModalPayment] = useState(null);
    const [cashNote, setCashNote] = useState('');
    const [submittingCash, setSubmittingCash] = useState(false);

    // PayOS QR Modal
    const [qrModalPayment, setQrModalPayment] = useState(null);
    const [qrData, setQrData] = useState(null);
    const [loadingQr, setLoadingQr] = useState(false);
    const [checkingQr, setCheckingQr] = useState(false);

    // tai 1 trang phieu thu theo bo loc; luon ra danh sach, bam phieu moi mo chi tiet
    const fetchPayments = useCallback(async (pageToLoad = 0) => {
        const { params, error } = searchParams({
            search, status: statusFilter, type: typeTab, from: fromDate, to: toDate, page: pageToLoad,
        });
        setSearchError(error || '');
        if (error) return;
        setLoading(true);
        try {
            const res = await paymentApi.list(params);
            const content = res?.data?.content || res?.content || (Array.isArray(res?.data) ? res.data : []);
            const page = res?.data ?? res;
            setPayments(content);
            setTotalElements(page?.totalElements ?? content.length);
            setPageNumber(pageToLoad);
        } catch (err) {
            setNotice(confirmErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter, typeTab, fromDate, toDate]);

    // dem tren toan bo phieu: chi lay size=1 de doc totalElements; da thu hom nay tinh theo gio thu tien
    const fetchStats = useCallback(async () => {
        const today = clinicToday();
        try {
            const [allRes, pendingRes, todayRes] = await Promise.all([
                paymentApi.list({ page: 0, size: 1 }),
                paymentApi.list({ status: 'PENDING', page: 0, size: 1 }),
                paymentApi.history({ status: 'PAID', from: today, to: today, mine: 'false', page: 0, size: 1 }),
            ]);
            setStats({
                all: totalOf(allRes),
                pending: totalOf(pendingRes),
                paidToday: totalOf((todayRes?.data ?? todayRes)?.receipts),
            });
        } catch {
            // loi dem thi giu so cu, danh sach van dung duoc
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchStats();
        }, 0);
        return () => window.clearTimeout(timer);
    }, [fetchStats]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchPayments();
        }, 0);
        return () => window.clearTimeout(timer);
    }, [fetchPayments]);

    const filtered = useMemo(() => {
        return payments;
    }, [payments]);

    // sau khi thu tien / lam moi: dem lai + tai lai dung trang dang xem
    const reloadAll = useCallback((page) => {
        void fetchStats();
        void fetchPayments(page);
    }, [fetchStats, fetchPayments]);
    const reloadCurrentPage = () => reloadAll(pageNumber);
    const totalPages = Math.max(1, Math.ceil(totalElements / PAYMENT_PAGE_SIZE));
    const firstRow = totalElements === 0 ? 0 : pageNumber * PAYMENT_PAGE_SIZE + 1;
    const lastRow = pageNumber * PAYMENT_PAGE_SIZE + payments.length;

    // Xu ly xac nhan tien mat
    const handleConfirmCash = async () => {
        if (!cashModalPayment || submittingCash) return;
        setSubmittingCash(true);
        try {
            const res = await paymentApi.confirm(cashModalPayment.id, {
                paymentMethod: 'CASH',
                note: cashNote.trim() || undefined,
            });
            const confirmed = res?.data || res;
            setNotice(confirmedNoticeText(confirmed));
            setQueueTicketVisitId(ticketVisitOf(confirmed));
            setCashModalPayment(null);
            setCashNote('');
            reloadAll(pageNumber);
        } catch (err) {
            alert(confirmErrorMessage(err));
            setCashModalPayment(null);
            reloadAll(pageNumber);
        } finally {
            setSubmittingCash(false);
        }
    };

    // Mo modal QR PayOS
    const handleOpenPayosQr = async (payment) => {
        setQrModalPayment(payment);
        setLoadingQr(true);
        setQrData(null);
        try {
            const res = await paymentApi.createPayosQr(payment.id);
            const data = res?.data || res;
            setQrData(data);
        } catch (err) {
            alert(err?.errorResponse?.code === 'PAYMENT_AWAITS_CONCLUSION'
                ? MSG.AWAITS_CONCLUSION
                : err?.message || 'Không thể tạo mã QR PayOS');
            setQrModalPayment(null);
        } finally {
            setLoadingQr(false);
        }
    };

    // Kiem tra trang thai PayOS
    const handleCheckPayosStatus = async () => {
        if (!qrModalPayment || checkingQr) return;
        setCheckingQr(true);
        try {
            const res = await paymentApi.syncPayos(qrModalPayment.id);
            const data = res?.data || res;
            if (data?.status === 'PAID') {
                setNotice(`Phiếu ${qrModalPayment.paymentCode} đã thanh toán thành công qua PayOS!`);
                setQueueTicketVisitId(ticketVisitOf(qrModalPayment));
                setQrModalPayment(null);
                setQrData(null);
                reloadAll(pageNumber);
            } else {
                setNotice('Chưa nhận được giao dịch chuyển khoản. Vui lòng thử lại sau khi chuyển tiền.');
            }
        } catch (err) {
            alert(err?.message || 'Lỗi khi kiểm tra trạng thái thanh toán');
        } finally {
            setCheckingQr(false);
        }
    };

    // Polling tu dong khi mo QR modal
    useEffect(() => {
        if (!qrModalPayment || qrModalPayment.status === 'PAID') return;
        const timer = setInterval(async () => {
            try {
                const res = await paymentApi.syncPayos(qrModalPayment.id);
                const data = res?.data || res;
                if (data?.status === 'PAID') {
                    setNotice(`Thanh toán PayOS thành công cho phiếu ${qrModalPayment.paymentCode}!`);
                    setQueueTicketVisitId(ticketVisitOf(qrModalPayment));
                    setQrModalPayment(null);
                    setQrData(null);
                    reloadAll(pageNumber);
                }
            } catch {
                // loi khi hoi ngam thi bo qua
            }
        }, 3000);
        return () => clearInterval(timer);
    }, [qrModalPayment, reloadAll, pageNumber]);

    return (
        <main className="min-h-screen bg-[#f4f8f7] p-4 text-[#142534] sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-semibold text-teal-700">METPH / THU NGÂN VIỆN PHÍ</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">Quản lý thu ngân & thanh toán</h1>
                        <p className="mt-2 text-sm text-[#60737d]">
                            Thu phí khám dịch vụ: <strong>Lần 1 (Khám lâm sàng)</strong> & <strong>Lần 2 (Chỉ định cận lâm sàng)</strong> bằng Tiền mặt hoặc Chuyển khoản QR PayOS.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={reloadCurrentPage}
                            disabled={loading}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#d5e0dc] bg-white px-4 py-2 text-sm font-semibold text-[#142534] hover:bg-[#edf5f3]"
                        >
                            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                            Làm mới
                        </button>
                    </div>
                </header>

                {notice && (
                    <div role="status" className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
                        <span>{notice}</span>
                        <button className="ml-3 font-bold underline" onClick={() => setNotice('')}>
                            Đóng
                        </button>
                    </div>
                )}

                {/* Thong ke nhanh */}
                <section className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#e3ece9] bg-white p-5 shadow-sm">
                        <p className="text-sm text-[#60737d]">Tổng số phiếu thu</p>
                        <p className="mt-2 text-3xl font-bold text-slate-800">{stats.all}</p>
                    </div>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm">
                        <p className="text-sm font-medium text-amber-700">Chờ thanh toán (Cần thu)</p>
                        <p className="mt-2 text-3xl font-bold text-amber-800">
                            {stats.pending}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-5 shadow-sm">
                        <p className="text-sm font-medium text-teal-700">Đã thanh toán hôm nay</p>
                        <p className="mt-2 text-3xl font-bold text-teal-800">
                            {stats.paidToday}
                        </p>
                    </div>
                </section>

                {/* Danh sach & Bo loc */}
                <section className="overflow-hidden rounded-2xl border border-[#e3ece9] bg-white shadow-sm">
                    {/* Tab chuyen doi Lan 1 / Lan 2 */}
                    <div className="flex flex-wrap items-center gap-2 border-b border-[#edf2f0] bg-[#f8fbfa] p-4">
                        {[
                            { key: 'ALL', label: 'Tất cả phiếu' },
                            { key: 'EXAMINATION_FEE', label: 'Lần 1: Phí khám ban đầu' },
                            { key: 'PARACLINICAL_FEE', label: 'Lần 2: Phí cận lâm sàng (CLS)' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setTypeTab(tab.key)}
                                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                                    typeTab === tab.key
                                        ? 'bg-[#0d9488] text-white shadow-sm'
                                        : 'bg-white text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <PaymentFilterBar
                      fromDate={fromDate}
                      search={search}
                      searchError={searchError}
                      setFromDate={setFromDate}
                      setSearch={setSearch}
                      setStatusFilter={setStatusFilter}
                      setToDate={setToDate}
                      statusFilter={statusFilter}
                      toDate={toDate}
                      totalElements={totalElements}
                    />

                    <div className="overflow-x-auto">
                        <PaymentTable
                          filtered={filtered}
                          handleOpenPayosQr={handleOpenPayosQr}
                          loading={loading}
                          setCashModalPayment={setCashModalPayment}
                        />
                    </div>

                    {totalElements > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#e3ece9] px-5 py-4 text-sm text-[#60737d] sm:flex-row">
                            <span>Hiển thị {firstRow}–{lastRow} trên tổng số {totalElements} phiếu thu</span>
                            <nav aria-label="Phân trang" className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    aria-label="Trang trước"
                                    disabled={loading || pageNumber === 0}
                                    onClick={() => void fetchPayments(pageNumber - 1)}
                                    className={PAGE_BUTTON_CLASS}
                                >
                                    <ChevronsLeft size={14} />
                                </button>
                                <span className="px-2">Trang {pageNumber + 1}/{totalPages}</span>
                                <button
                                    type="button"
                                    aria-label="Trang sau"
                                    disabled={loading || pageNumber + 1 >= totalPages}
                                    onClick={() => void fetchPayments(pageNumber + 1)}
                                    className={PAGE_BUTTON_CLASS}
                                >
                                    <ChevronsRight size={14} />
                                </button>
                            </nav>
                        </div>
                    )}
                </section>
            </div>

            {/* MODAL XAC NHAN TIEN MAT */}
            {cashModalPayment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
                    <PaymentListCashModal
                      cashModalPayment={cashModalPayment}
                      cashNote={cashNote}
                      handleConfirmCash={handleConfirmCash}
                      setCashModalPayment={setCashModalPayment}
                      setCashNote={setCashNote}
                      submittingCash={submittingCash}
                    />
                </div>
            )}

            {/* MODAL THANH TOAN QR PAYOS */}
            {qrModalPayment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
                    <PaymentListQrModal
                      checkingQr={checkingQr}
                      handleCheckPayosStatus={handleCheckPayosStatus}
                      handleOpenPayosQr={handleOpenPayosQr}
                      loadingQr={loadingQr}
                      qrData={qrData}
                      qrModalPayment={qrModalPayment}
                      setQrData={setQrData}
                      setQrModalPayment={setQrModalPayment}
                    />
                </div>
            )}


            {queueTicketVisitId && (
                <QueueTicketDialog visitId={queueTicketVisitId} onClose={() => setQueueTicketVisitId(null)} />
            )}
        </main>
    );
}
