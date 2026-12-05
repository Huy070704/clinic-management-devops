import { Banknote, X, RefreshCw, CheckCircle2 } from 'lucide-react';
import { formatMoney } from './paymentData';

export function CashPaymentModal({ cashModal, cashReceived, confirmingCash, handleConfirmCash, setCashModal, setCashReceived }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-emerald-700 px-6 py-4 text-white">
                <div className="flex items-center gap-2.5">
                    <Banknote className="h-6 w-6 text-emerald-200" />
                    <div>
                        <h3 className="font-bold">Thu tiền mặt tại quầy</h3>
                        <p className="text-xs text-emerald-100">Mã phiếu: {cashModal.paymentCode}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setCashModal(null)}
                    className="rounded-lg p-1 text-emerald-100 hover:bg-emerald-800 hover:text-white"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <div className="p-6 space-y-4">
                {/* Tom tat thong tin */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
                    <div className="flex justify-between">
                        <span className="text-slate-500">Bệnh nhân:</span>
                        <span className="font-bold text-slate-800">{cashModal.patientName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500">Loại phí:</span>
                        <span className="font-semibold text-slate-800">
                            {(cashModal.type || cashModal.paymentType) === 'EXAMINATION_FEE' ? 'Tiền khám ban đầu (Lần 1)' : 'Cận lâm sàng (Lần 2)'}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500">Phòng khám:</span>
                        <span className="text-slate-800">{cashModal.roomName || '—'}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-sm">
                        <span className="font-bold text-slate-700">Tổng tiền phải thu:</span>
                        <span className="font-extrabold text-teal-700">
                            {formatMoney(cashModal.patientTotalAmount ?? cashModal.totalAmount ?? cashModal.amount ?? 0)}
                        </span>
                    </div>
                </div>

                {/* Tien khach dua & tien thoi */}
                <div>
                    <label className="block text-xs font-semibold text-slate-700">
                        Số tiền khách đưa (VNĐ)
                    </label>
                    <input
                        type="number"
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base font-bold text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                </div>

                <div className="flex justify-between rounded-xl bg-slate-100 p-3 text-xs">
                    <span className="font-medium text-slate-600">Tiền thối lại cho khách:</span>
                    <span className="font-bold text-emerald-700">
                        {formatMoney(Math.max(0, Number(cashReceived || 0) - Number(cashModal.patientTotalAmount ?? cashModal.totalAmount ?? cashModal.amount ?? 0)))}
                    </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => setCashModal(null)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        disabled={confirmingCash}
                        onClick={handleConfirmCash}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                    >
                        {confirmingCash ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        Xác nhận đã thu tiền
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
}
