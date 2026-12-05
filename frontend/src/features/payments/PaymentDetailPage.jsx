import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useParams } from 'react-router';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import paymentApi from './paymentApi';
import PaymentReceipt from './PaymentReceipt';
import { MSG, confirmErrorMessage, confirmedNoticeText, printErrorMessage, queueTicketVisitId } from './paymentData';
import { QueueTicketDialog } from '../visits/QueueTicketDialog';
import { PaymentDetailQrModal } from './PaymentDetailQrModal';
import { PaymentDetailCashModal } from './PaymentDetailCashModal';
import { PaymentActions } from './PaymentActions';
import { PaymentSummarySection } from './PaymentSummarySection';
import { BillItemsSection } from './BillItemsSection';

function StatusBadge({ value }) {
    if (value === 'PAID') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-700 ring-1 ring-inset ring-teal-200">
                <span className="h-2 w-2 rounded-full bg-teal-600" />
                ĐÃ THANH TOÁN
            </span>
        );
    }
    if (value === 'PENDING') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-200">
                <span className="h-2 w-2 rounded-full bg-amber-600 animate-pulse" />
                CHỜ THANH TOÁN
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-600 ring-1 ring-inset ring-slate-200">
            {value}
        </span>
    );
}

function TypeBadge({ type }) {
    if (type === 'EXAMINATION_FEE') {
        return (
            <span className="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-200">
                THANH TOÁN LẦN 1: PHÍ KHÁM BAN ĐẦU
            </span>
        );
    }
    return (
        <span className="inline-flex items-center rounded-lg bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 ring-1 ring-inset ring-purple-200">
            THANH TOÁN LẦN 2: CHỈ ĐỊNH CẬN LÂM SÀNG (CLS)
        </span>
    );
}

// UC-71, UC-72: chi tiet phieu thu (thu tien, in phieu)
export default function PaymentDetailPage() {
    const { id } = useParams();
    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [notice, setNotice] = useState('');

    // Modal Thu tien mat
    const [cashModalOpen, setCashModalOpen] = useState(false);
    const [cashNote, setCashNote] = useState('');
    const [submittingCash, setSubmittingCash] = useState(false);

    // Modal PayOS QR
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [qrData, setQrData] = useState(null);
    const [loadingQr, setLoadingQr] = useState(false);
    const [checkingQr, setCheckingQr] = useState(false);
    const isPrintable = payment?.status === 'PAID' || payment?.status === 'FEE_EXEMPT';
    const [receipt, setReceipt] = useState(null);
    // da thu phi kham thi in duoc phieu so thu tu
    const [queueTicketOpen, setQueueTicketOpen] = useState(false);
    const ticketVisitId = payment?.status === 'PAID' ? queueTicketVisitId(payment) : null;
    const openQueueTicket = () => {
        setReceipt(null); // only one sheet may be on the page when printing
        setQueueTicketOpen(true);
    };

    // UC-72: lay noi dung phieu (ghi log in / ban sao), hien ban xem truoc roi mo hop thoai in
    const handlePrint = async () => {
        try {
            const data = await paymentApi.prepareReceiptPrint(payment.id);
            // ve xong to phieu len trang roi moi mo hop thoai in (tranh in trang trang)
            flushSync(() => setReceipt(data));
            window.print();
        } catch (err) {
            setNotice(printErrorMessage(err));
        }
    };

    // thu xong: phi kham thi mo phieu so thu tu; khoan khac thi in phieu thu
    const afterPaid = async () => {
        if (queueTicketVisitId(payment)) {
            openQueueTicket();
        } else {
            await handlePrint();
        }
    };
    // giu ham afterPaid moi nhat cho vong hoi PayOS
    const afterPaidRef = useRef(afterPaid);
    useEffect(() => {
        afterPaidRef.current = afterPaid;
    });

    // tai chi tiet phieu thu
    const loadPayment = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        setError('');
        try {
            const res = await paymentApi.getById(id);
            const data = res?.data || res;
            setPayment(data);
        } catch (err) {
            setError(err?.message || 'Không thể tải thông tin phiếu thu');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadPayment();
        }, 0);
        return () => window.clearTimeout(timer);
    }, [loadPayment]);

    const handleCopy = (text) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Xac nhan tien mat
    const handleConfirmCash = async () => {
        if (submittingCash) return;
        setSubmittingCash(true);
        try {
            const res = await paymentApi.confirm(payment.id, {
                paymentMethod: 'CASH',
                note: cashNote.trim() || undefined,
            });
            setNotice(confirmedNoticeText(res?.data || res));
            setCashModalOpen(false);
            await loadPayment();
            await afterPaid();
        } catch (err) {
            alert(confirmErrorMessage(err));
            setCashModalOpen(false);
            loadPayment();
        } finally {
            setSubmittingCash(false);
        }
    };

    // Mo PayOS QR
    const handleOpenPayosQr = async () => {
        setQrModalOpen(true);
        setLoadingQr(true);
        try {
            const res = await paymentApi.createPayosQr(payment.id);
            const data = res?.data || res;
            setQrData(data);
        } catch (err) {
            alert(err?.errorResponse?.code === 'PAYMENT_AWAITS_CONCLUSION'
                ? MSG.AWAITS_CONCLUSION
                : err?.message || 'Không thể tạo mã QR PayOS');
            setQrModalOpen(false);
        } finally {
            setLoadingQr(false);
        }
    };

    // Kiem tra trang thai PayOS
    const handleCheckPayosStatus = async () => {
        if (checkingQr) return;
        setCheckingQr(true);
        try {
            const res = await paymentApi.syncPayos(payment.id);
            const data = res?.data || res;
            if (data?.status === 'PAID') {
                setNotice('Thanh toán thành công qua PayOS!');
                setQrModalOpen(false);
                await loadPayment();
                await afterPaid();
            } else {
                alert('Chưa nhận được tiền chuyển khoản. Vui lòng kiểm tra lại sau ít giây.');
            }
        } catch (err) {
            alert(err?.message || 'Lỗi kiểm tra thanh toán');
        } finally {
            setCheckingQr(false);
        }
    };

    // Polling tu dong khi mo QR modal
    useEffect(() => {
        if (!qrModalOpen || payment?.status === 'PAID') return;
        const timer = setInterval(async () => {
            try {
                const res = await paymentApi.syncPayos(payment.id);
                const data = res?.data || res;
                if (data?.status === 'PAID') {
                    setNotice('Thanh toán thành công qua PayOS!');
                    setQrModalOpen(false);
                    await loadPayment();
                    await afterPaidRef.current();
                }
            } catch {
                // loi khi hoi ngam thi bo qua
            }
        }, 3000);
        return () => clearInterval(timer);
    }, [qrModalOpen, payment?.status, payment?.id, loadPayment]);

    if (loading) {
        return (
            <main className="min-h-screen bg-[#f4f8f7] p-8 flex items-center justify-center">
                <div className="flex items-center gap-3 text-teal-700">
                    <RefreshCw size={24} className="animate-spin" />
                    <span className="font-medium">Đang tải chi tiết phiếu thu...</span>
                </div>
            </main>
        );
    }

    if (error || !payment) {
        return (
            <main className="min-h-screen bg-[#f4f8f7] p-8">
                <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 shadow-sm text-center space-y-4">
                    <p className="text-red-600 font-semibold">{error || 'Không tìm thấy phiếu thu'}</p>
                    <Link
                        to="../payments"
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                    >
                        <ArrowLeft size={16} /> Quay lại danh sách
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#f4f8f7] p-4 text-[#142534] sm:p-6 lg:p-8">
            <div className="mx-auto max-w-5xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#60737d]">
                    <div className="flex items-center gap-2">
                        <Link to="../payments" className="hover:text-teal-700 flex items-center gap-1 font-medium">
                            <ArrowLeft size={14} /> Quản lý thanh toán
                        </Link>
                        <span>/</span>
                        <span className="text-[#142534] font-semibold">Chi tiết phiếu thu</span>
                    </div>
                    <TypeBadge type={payment.type} />
                </div>

                {notice && (
                    <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
                        <span>{notice}</span>
                        <button onClick={() => setNotice('')} className="font-bold underline ml-2">
                            Đóng
                        </button>
                    </div>
                )}

                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <p className="text-sm font-semibold text-teal-700">METPH / THU NGÂN VIỆN PHÍ</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">Chi tiết phiếu thanh toán viện phí</h1>
                        <p className="mt-1 text-sm text-[#60737d]">
                            Mã phiếu: <span className="font-mono font-bold text-slate-800">{payment.paymentCode}</span>
                        </p>
                    </div>
                    <StatusBadge value={payment.status} />
                </header>

                {/* THONG TIN TAI CHINH TONG QUAN */}
                <PaymentSummarySection copied={copied} handleCopy={handleCopy} payment={payment} />

                {/* CHI TIET CAC KHOAN THU */}
                <BillItemsSection payment={payment} />

                {/* NUT THAO TAC */}
                <PaymentActions
                  handleOpenPayosQr={handleOpenPayosQr}
                  handlePrint={handlePrint}
                  isPrintable={isPrintable}
                  openQueueTicket={openQueueTicket}
                  payment={payment}
                  setCashModalOpen={setCashModalOpen}
                  ticketVisitId={ticketVisitId}
                />
            </div>

            {/* MODAL TIEN MAT */}
            {cashModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
                    <PaymentDetailCashModal
                      cashNote={cashNote}
                      handleConfirmCash={handleConfirmCash}
                      payment={payment}
                      setCashModalOpen={setCashModalOpen}
                      setCashNote={setCashNote}
                      submittingCash={submittingCash}
                    />
                </div>
            )}

            {/* MODAL QR PAYOS */}
            {qrModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
                    <PaymentDetailQrModal
                      checkingQr={checkingQr}
                      handleCheckPayosStatus={handleCheckPayosStatus}
                      handleOpenPayosQr={handleOpenPayosQr}
                      loadingQr={loadingQr}
                      payment={payment}
                      qrData={qrData}
                      setQrModalOpen={setQrModalOpen}
                    />
                </div>
            )}
            {receipt && (
                <section aria-label="Xem trước phiếu thu" className="mx-auto mt-6 max-w-2xl">
                    <PaymentReceipt receipt={receipt} />
                </section>
            )}
            {queueTicketOpen && ticketVisitId && (
                <QueueTicketDialog visitId={ticketVisitId} onClose={() => setQueueTicketOpen(false)} />
            )}
        </main>
    );
}
