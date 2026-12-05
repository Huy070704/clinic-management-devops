import { QrCode, X, RefreshCw, Clock, ExternalLink, AlertCircle } from 'lucide-react';
import { PayosQrCountdown } from './PayosQrCountdown';
import { formatMoney } from './paymentData';

export function PayosQrModal({ handleOpenQrModal, handleSyncQr, loadingQr, qrModal, setQrModal, syncingQr }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-blue-700 px-6 py-4 text-white">
                <div className="flex items-center gap-2.5">
                    <QrCode className="h-6 w-6 text-blue-200" />
                    <div>
                        <h3 className="font-bold">Quét mã PayOS VietQR</h3>
                        <p className="text-xs text-blue-100">Bệnh nhân: {qrModal.payment?.patientName}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setQrModal(null)}
                    className="rounded-lg p-1 text-blue-100 hover:bg-blue-800 hover:text-white"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <div className="p-6 text-center space-y-4">
                {loadingQr ? (
                    <div className="py-12">
                        <RefreshCw className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                        <p className="mt-3 text-sm text-slate-500">Đang khởi tạo mã QR PayOS...</p>
                    </div>
                ) : qrModal.qrData?.qrCode ? (
                    <>
                        <div className="mx-auto w-64 overflow-hidden rounded-2xl border-2 border-blue-600 bg-white p-3 shadow-md">
                            <img
                                src={
                                    qrModal.qrData.qrCode.startsWith('http') || qrModal.qrData.qrCode.startsWith('data:')
                                        ? qrModal.qrData.qrCode
                                        : `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
                                              qrModal.qrData.qrCode
                                          )}`
                                }
                                alt="PayOS VietQR"
                                className="h-full w-full object-contain"
                                onError={(e) => {
                                    e.currentTarget.src = `https://quickchart.io/qr?size=300&text=${encodeURIComponent(qrModal.qrData.qrCode)}`;
                                }}
                            />
                        </div>

                        <div className="text-center">
                            <p className="text-xs text-slate-500">Số tiền cần thanh toán:</p>
                            <p className="text-2xl font-extrabold text-blue-700">
                                {formatMoney(qrModal.payment.patientTotalAmount ?? qrModal.payment.totalAmount ?? qrModal.payment.amount ?? 0)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs space-y-1.5">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Ngân hàng:</span>
                                <span className="font-bold text-slate-800">{qrModal.qrData.accountName || 'PayOS VietQR'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Số tài khoản:</span>
                                <span className="font-mono font-bold text-slate-800">{qrModal.qrData.accountNumber || '—'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Nội dung CK:</span>
                                <span className="font-mono font-bold text-blue-700">{qrModal.qrData.description || qrModal.payment.paymentCode}</span>
                            </div>
                        </div>

                        <PayosQrCountdown
                            expiredAt={qrModal.qrData.expiredAt}
                            onRenew={() => handleOpenQrModal(qrModal.payment)}
                            renewing={loadingQr}
                        />

                        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                            <Clock className="h-4 w-4 animate-spin text-blue-500" />
                            <span>Đang tự động kiểm tra thanh toán mỗi 3 giây...</span>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            {qrModal.qrData.checkoutUrl && (
                                <a
                                    href={qrModal.qrData.checkoutUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    Mở cổng PayOS
                                </a>
                            )}
                            <button
                                type="button"
                                disabled={syncingQr}
                                onClick={handleSyncQr}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
                            >
                                {syncingQr ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                                Kiểm tra ngay
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="py-8 text-rose-600">
                        <AlertCircle className="mx-auto h-8 w-8" />
                        <p className="mt-2 text-sm font-semibold">Không thể tải mã QR PayOS</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
