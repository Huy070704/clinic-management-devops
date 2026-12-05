import { X, CheckCircle2 } from 'lucide-react';
import { collectAmount } from './paymentData';
import { money } from './paymentData';
import { TypeBadge } from './TypeBadge';

export function PaymentListCashModal({ cashModalPayment, cashNote, handleConfirmCash, setCashModalPayment, setCashNote, submittingCash }) {
  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-800">Xác nhận thu tiền mặt</h3>
            <button onClick={() => setCashModalPayment(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X size={18} />
            </button>
        </div>

        <div className="mt-4 space-y-3">
            <div className="rounded-xl bg-slate-50 p-4 space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Mã phiếu:</span>
                    <span className="font-semibold text-slate-800">{cashModalPayment.paymentCode}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Bệnh nhân:</span>
                    <span className="font-semibold text-slate-800">{cashModalPayment.patientName}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Loại phí:</span>
                    <TypeBadge type={cashModalPayment.type} grouped={Boolean(cashModalPayment.collectGroup)} />
                </div>
                <div className="flex justify-between text-base font-bold border-t border-slate-200 pt-2">
                    <span className="text-slate-700">Tổng tiền thu:</span>
                    <span className="text-emerald-700">{money(collectAmount(cashModalPayment))}</span>
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ghi chú (tùy chọn)</label>
                <input
                    value={cashNote}
                    onChange={(e) => setCashNote(e.target.value)}
                    placeholder="Nhập ghi chú thu tiền mặt..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500"
                />
            </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
            <button
                type="button"
                onClick={() => setCashModalPayment(null)}
                disabled={submittingCash}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
                Hủy bỏ
            </button>
            <button
                type="button"
                onClick={handleConfirmCash}
                disabled={submittingCash}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
                <CheckCircle2 size={16} />
                {submittingCash ? 'Đang xử lý...' : 'Xác nhận đã thu'}
            </button>
        </div>
    </div>
  );
}
