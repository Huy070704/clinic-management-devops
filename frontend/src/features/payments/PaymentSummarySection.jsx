import { collectAmount } from './paymentData';
import { Clock, Check, Copy } from 'lucide-react';
import { money } from './paymentData';

export function PaymentSummarySection({ copied, handleCopy, payment }) {
  return (
    <section className="rounded-2xl border border-[#e3ece9] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#edf2f0] pb-5 sm:flex-row sm:items-center">
            <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#60737d]">
                    Số tiền bệnh nhân phải thanh toán
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-teal-800">
                    {money(collectAmount(payment))}
                </p>
            </div>
            <div className="rounded-xl bg-[#e8faf6] px-4 py-3 text-sm text-teal-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                    <Clock size={15} /> Phiếu tạo lúc:
                </p>
                <p className="font-mono text-xs">
                    {payment.createdAt ? new Date(payment.createdAt).toLocaleString('vi-VN') : '—'}
                </p>
                {payment.receiptNumber && (
                    <p className="text-xs pt-1 border-t border-teal-200">
                        Số biên lai: <strong className="font-mono">{payment.receiptNumber}</strong>
                    </p>
                )}
            </div>
        </div>

        {/* THONG TIN BENH NHAN & LUOT KHAM */}
        <div className="grid gap-x-8 gap-y-4 pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8c9da6]">Họ và tên bệnh nhân</p>
                <p className="mt-1 font-bold text-base text-slate-800">{payment.patientName}</p>
            </div>
            <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8c9da6]">Mã bệnh nhân</p>
                <p className="mt-1 font-mono font-semibold text-slate-700">{payment.patientCode}</p>
            </div>
            <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8c9da6]">Số vào viện (VV)</p>
                <p className="mt-1 font-mono font-semibold text-teal-700">{payment.sovaovien || '—'}</p>
            </div>
            <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8c9da6]">Giới tính / Ngày sinh</p>
                <p className="mt-1 font-medium text-slate-700">
                    {payment.patientGender || '—'}{' '}
                    {payment.patientDob ? `• ${new Date(`${payment.patientDob}T00:00:00`).toLocaleDateString('vi-VN')}` : ''}
                </p>
            </div>
            <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8c9da6]">Số điện thoại</p>
                <p className="mt-1 font-medium text-slate-700">{payment.patientPhone || '—'}</p>
            </div>
            <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8c9da6]">Phòng khám chỉ định</p>
                <p className="mt-1 font-medium text-slate-700">{payment.roomName || '—'}</p>
            </div>
        </div>

        {/* VISIT ID VOI NUT SAO CHEP */}
        {payment.visitId && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-500 border border-slate-100">
                <span>Mã lượt khám (Visit ID):</span>
                <span className="font-mono text-slate-700 select-all">{payment.visitId}</span>
                <button
                    onClick={() => handleCopy(payment.visitId)}
                    className="ml-auto inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-1 text-slate-600 hover:bg-slate-50 text-[11px]"
                >
                    {copied ? <Check size={12} className="text-teal-600" /> : <Copy size={12} />}
                    {copied ? 'Đã sao chép' : 'Sao chép'}
                </button>
            </div>
        )}
    </section>
  );
}
