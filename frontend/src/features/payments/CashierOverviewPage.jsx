import { Link } from 'react-router';
import { RefreshCw, CheckCircle2, Clock, AlertCircle, X, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { QueueTicketDialog } from '../visits/QueueTicketDialog';
import { PayosQrModal } from './PayosQrModal';
import { CashPaymentModal } from './CashPaymentModal';
import { PaidPaymentsTable } from './PaidPaymentsTable';
import { PendingPaymentsTable } from './PendingPaymentsTable';
import { CashierStatCards } from './CashierStatCards';
import { useCashierOverview } from './useCashierOverview';

// so dong moi trang cua 2 bang (cho thu / da thu)
const PENDING_PAGE_SIZE = 20;
// 2 nua cua trang tong quan
const VIEW_PENDING = 'PENDING';
const VIEW_PAID = 'PAID';

const PAGE_BUTTON_CLASS =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300';

// UC-69: trang Tong quan thu ngan (phieu cho thu, thu tien mat / QR)
export default function CashierOverviewPage() {
    const {
      cashModal,
      cashReceived,
      chooseFilter,
      confirmingCash,
      error,
      fetchPayments,
      filterType,
      handleConfirmCash,
      handleOpenCashModal,
      handleOpenQrModal,
      handleSyncQr,
      loading,
      loadingQr,
      notice,
      paidPage,
      paidPageCount,
      paidRows,
      paidTotal,
      pendingCurrentPage,
      pendingPageCount,
      pendingPageRows,
      pendingTotal,
      qrModal,
      queueTicketVisitId,
      setCashModal,
      setCashReceived,
      setError,
      setNotice,
      setPaidPage,
      setPendingPage,
      setQrModal,
      setQueueTicketVisitId,
      setView,
      stats,
      syncingQr,
      view,
    } = useCashierOverview();

    return (
        <main className="min-h-screen bg-[#f4f8f7] p-4 text-[#142534] sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-6">
                {/* Header */}
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
                            <span>METPH</span>
                            <span>/</span>
                            <span>BỘ PHẬN THU NGÂN</span>
                        </div>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">Tổng quan thu ngân</h1>
                        <p className="mt-1 text-sm text-[#60737d]">
                            Tiếp nhận và xử lý các lượt khám chuyển sang từ <strong>Lễ tân (Tiền khám Lần 1)</strong> và <strong>Bác sĩ (Tiền CLS Lần 2)</strong>.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={fetchPayments}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-teal-600' : 'text-slate-500'}`} />
                            Làm mới dữ liệu
                        </button>
                        <Link
                            to="payments"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0d9488] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0f766e]"
                        >
                            Quản lý toàn bộ phiếu thu →
                        </Link>
                    </div>
                </header>

                {/* Banner thong bao */}
                {notice && (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900 shadow-sm">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-teal-600" />
                            <span className="font-medium">{notice}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setNotice('')}
                            className="rounded-lg p-1 text-teal-700 hover:bg-teal-100"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {error && (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-sm">
                        <div className="flex items-center gap-3">
                            <AlertCircle className="h-5 w-5 flex-shrink-0 text-rose-600" />
                            <span>{error}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setError('')}
                            className="rounded-lg p-1 text-rose-700 hover:bg-rose-100"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Thong ke 4 the */}
                <CashierStatCards stats={stats} />

                {/* TRANG CHIA 2 NUA: CHO THU TIEN / DA THU TIEN */}
                <section className="overflow-hidden rounded-2xl border border-[#e3ece9] bg-white shadow-sm">
                    <div role="tablist" aria-label="Phiếu thu" className="flex border-b border-[#edf2f0] bg-[#f8fbfa]">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={view === VIEW_PENDING}
                            onClick={() => setView(VIEW_PENDING)}
                            className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3.5 text-sm font-bold transition ${
                                view === VIEW_PENDING
                                    ? 'border-amber-500 bg-white text-amber-800'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <Clock className="h-4 w-4" />
                            Chờ thu tiền ({pendingTotal})
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={view === VIEW_PAID}
                            onClick={() => setView(VIEW_PAID)}
                            className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3.5 text-sm font-bold transition ${
                                view === VIEW_PAID
                                    ? 'border-emerald-500 bg-white text-emerald-800'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            Đã thu tiền ({paidTotal})
                        </button>
                    </div>

                    {view === VIEW_PENDING && (
                    <>
                    <div className="flex flex-col justify-between gap-3 border-b border-[#edf2f0] p-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-[#142534]">
                                Lượt khám chờ thu tiền
                                <span className="ml-2.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                                    {pendingTotal} đơn chờ xử lý
                                </span>
                            </h2>
                            <p className="mt-1 text-xs text-[#60737d]">
                                Danh sách các lượt khám vừa được Lễ tân hoặc Bác sĩ gửi sang, sẵn sàng để thu tiền mặt hoặc quét mã VietQR PayOS.
                            </p>
                        </div>

                        {/* Tabs loc loai don */}
                        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-medium">
                            <button
                                type="button"
                                onClick={() => chooseFilter('ALL')}
                                className={`rounded-lg px-3 py-1.5 transition ${
                                    filterType === 'ALL'
                                        ? 'bg-white font-bold text-teal-800 shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Tất cả ({stats.pendingTotal})
                            </button>
                            <button
                                type="button"
                                onClick={() => chooseFilter('EXAMINATION_FEE')}
                                className={`rounded-lg px-3 py-1.5 transition ${
                                    filterType === 'EXAMINATION_FEE'
                                        ? 'bg-white font-bold text-amber-800 shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                📋 Lễ tân gửi (Lần 1: {stats.pendingExam})
                            </button>
                            <button
                                type="button"
                                onClick={() => chooseFilter('PARACLINICAL_FEE')}
                                className={`rounded-lg px-3 py-1.5 transition ${
                                    filterType === 'PARACLINICAL_FEE'
                                        ? 'bg-white font-bold text-indigo-800 shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                🔬 Bác sĩ gửi (Lần 2: {stats.pendingPara})
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <PendingPaymentsTable
                          handleOpenCashModal={handleOpenCashModal}
                          handleOpenQrModal={handleOpenQrModal}
                          loading={loading}
                          pendingPageRows={pendingPageRows}
                        />
                    </div>

                    {pendingTotal > PENDING_PAGE_SIZE && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#e3ece9] px-5 py-4 text-sm text-[#60737d] sm:flex-row">
                            <span>
                                Hiển thị {pendingCurrentPage * PENDING_PAGE_SIZE + 1}–{pendingCurrentPage * PENDING_PAGE_SIZE + pendingPageRows.length} trên tổng số {pendingTotal} phiếu chờ thu
                            </span>
                            <nav aria-label="Phân trang" className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    aria-label="Trang trước"
                                    disabled={pendingCurrentPage === 0}
                                    onClick={() => setPendingPage(pendingCurrentPage - 1)}
                                    className={PAGE_BUTTON_CLASS}
                                >
                                    <ChevronsLeft size={14} />
                                </button>
                                <span className="px-2">Trang {pendingCurrentPage + 1}/{pendingPageCount}</span>
                                <button
                                    type="button"
                                    aria-label="Trang sau"
                                    disabled={pendingCurrentPage + 1 >= pendingPageCount}
                                    onClick={() => setPendingPage(pendingCurrentPage + 1)}
                                    className={PAGE_BUTTON_CLASS}
                                >
                                    <ChevronsRight size={14} />
                                </button>
                            </nav>
                        </div>
                    )}
                    </>
                    )}

                    {/* NUA 2: PHIEU DA THU TIEN (moi thu truoc) */}
                    {view === VIEW_PAID && (
                    <>
                    <div className="flex items-center justify-between border-b border-[#edf2f0] p-5">
                        <div>
                            <h2 className="text-lg font-bold text-[#142534]">Phiếu đã thu tiền</h2>
                            <p className="mt-0.5 text-xs text-[#60737d]">Các phiếu thu đã xác nhận thanh toán, mới thu xếp trước</p>
                        </div>
                        <Link to="payment-history" className="text-xs font-semibold text-teal-700 hover:text-teal-900">
                            Xem tất cả lịch sử →
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <PaidPaymentsTable loading={loading} paidRows={paidRows} />
                    </div>

                    {paidTotal > PENDING_PAGE_SIZE && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#e3ece9] px-5 py-4 text-sm text-[#60737d] sm:flex-row">
                            <span>
                                Hiển thị {paidPage * PENDING_PAGE_SIZE + 1}–{paidPage * PENDING_PAGE_SIZE + paidRows.length} trên tổng số {paidTotal} phiếu đã thu
                            </span>
                            <nav aria-label="Phân trang" className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    aria-label="Trang trước"
                                    disabled={paidPage === 0}
                                    onClick={() => setPaidPage(paidPage - 1)}
                                    className={PAGE_BUTTON_CLASS}
                                >
                                    <ChevronsLeft size={14} />
                                </button>
                                <span className="px-2">Trang {paidPage + 1}/{paidPageCount}</span>
                                <button
                                    type="button"
                                    aria-label="Trang sau"
                                    disabled={paidPage + 1 >= paidPageCount}
                                    onClick={() => setPaidPage(paidPage + 1)}
                                    className={PAGE_BUTTON_CLASS}
                                >
                                    <ChevronsRight size={14} />
                                </button>
                            </nav>
                        </div>
                    )}
                    </>
                    )}
                </section>
            </div>

            {/* MODAL: THU TIEN MAT */}
            {cashModal && (
                <CashPaymentModal
                  cashModal={cashModal}
                  cashReceived={cashReceived}
                  confirmingCash={confirmingCash}
                  handleConfirmCash={handleConfirmCash}
                  setCashModal={setCashModal}
                  setCashReceived={setCashReceived}
                />
            )}

            {/* MODAL: PAYOS QR CODE */}
            {qrModal && (
                <PayosQrModal
                  handleOpenQrModal={handleOpenQrModal}
                  handleSyncQr={handleSyncQr}
                  loadingQr={loadingQr}
                  qrModal={qrModal}
                  setQrModal={setQrModal}
                  syncingQr={syncingQr}
                />
            )}

            {queueTicketVisitId && (
                <QueueTicketDialog visitId={queueTicketVisitId} onClose={() => setQueueTicketVisitId(null)} />
            )}
        </main>
    );
}
