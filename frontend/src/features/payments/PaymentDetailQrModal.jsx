import { X, RefreshCw } from 'lucide-react';
import { collectAmount } from './paymentData';
import { PayosQrCountdown } from './PayosQrCountdown';
import { money } from './paymentData';

export function PaymentDetailQrModal({ checkingQr, handleCheckPayosStatus, handleOpenPayosQr, loadingQr, payment, qrData, setQrModalOpen }) {
  return (
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
                <h3 className="text-lg font-bold text-slate-800">Thanh toán qua QR PayOS</h3>
                <p className="text-xs text-slate-400">Quét mã bằng ứng dụng Ngân hàng</p>
            </div>
            <button onClick={() => setQrModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X size={18} />
            </button>
        </div>

        {loadingQr ? (
            <div className="py-12 text-center space-y-3">
                <RefreshCw size={32} className="mx-auto animate-spin text-teal-600" />
                <p className="text-sm font-medium text-slate-600">Đang khởi tạo mã QR...</p>
            </div>
        ) : qrData ? (
            <div className="mt-4 space-y-4">
                <div className="flex flex-col items-center justify-center rounded-2xl bg-teal-50/50 p-5 border border-teal-100">
                    <div className="overflow-hidden rounded-xl bg-white p-3 shadow-md">
                        <img
                            src={
                                qrData.qrCode?.startsWith('http') || qrData.qrCode?.startsWith('data:')
                                    ? qrData.qrCode
                                    : `https://img.vietqr.io/image/MB-0348888888-compact2.png?amount=${collectAmount(payment)}&addInfo=METPH%20${payment.paymentCode}`
                            }
                            alt="PayOS QR"
                            className="h-56 w-56 object-contain"
                        />
                    </div>
                    <p className="mt-3 text-lg font-extrabold text-teal-800">
                        {money(collectAmount(payment))}
                    </p>
                    <p className="text-xs text-slate-500 font-medium">
                        Mã phiếu: <strong>{payment.paymentCode}</strong> • Mã đơn:{' '}
                        <strong>{qrData.orderCode}</strong>
                    </p>
                </div>

                <PayosQrCountdown
                    expiredAt={qrData.expiredAt}
                    onRenew={handleOpenPayosQr}
                    renewing={loadingQr}
                />

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600 space-y-1">
                    <p>• Hệ thống tự động kiểm tra mỗi 3 giây.</p>
                    <p>• Sau khi quét mã chuyển tiền, phiếu sẽ tự động cập nhật.</p>
                </div>

                <div className="flex justify-between items-center gap-3">
                    {qrData.checkoutUrl && (
                        <a
                            href={qrData.checkoutUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-teal-700 underline"
                        >
                            Mở link PayOS →
                        </a>
                    )}
                    <div className="flex gap-2 ml-auto">
                        <button
                            type="button"
                            onClick={() => setQrModalOpen(false)}
                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Đóng
                        </button>
                        <button
                            type="button"
                            onClick={handleCheckPayosStatus}
                            disabled={checkingQr}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700 shadow-sm"
                        >
                            <RefreshCw size={13} className={checkingQr ? 'animate-spin' : ''} />
                            Kiểm tra đã thanh toán
                        </button>
                    </div>
                </div>
            </div>
        ) : null}
    </div>
  );
}
