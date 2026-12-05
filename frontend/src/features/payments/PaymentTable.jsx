import { Link } from 'react-router';
import { collectAmount, MSG, AWAITING_CONCLUSION_LABEL, SEARCH_MSG } from './paymentData';
import { Banknote, QrCode, CheckCircle2, Eye } from 'lucide-react';
import { money } from './paymentData';
import { TypeBadge } from './TypeBadge';

function StatusBadge({ value }) {
    if (value === 'PAID') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-200">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                Đã thanh toán
            </span>
        );
    }
    if (value === 'PENDING') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600 animate-pulse" />
                Chờ thanh toán
            </span>
        );
    }
    if (value === 'FEE_EXEMPT') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                Miễn phí
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
            {value}
        </span>
    );
}

export function PaymentTable({ filtered, handleOpenPayosQr, loading, setCashModalPayment }) {
  return (
    <table className="w-full min-w-[1000px] text-left text-sm">
        <thead className="bg-[#f8fbfa] text-xs uppercase tracking-wide text-[#60737d]">
            <tr>
                <th className="px-5 py-3 font-semibold">Mã phiếu / Lần khám</th>
                <th className="px-5 py-3 font-semibold">Bệnh nhân</th>
                <th className="px-5 py-3 font-semibold">Loại thanh toán</th>
                <th className="px-5 py-3 font-semibold">Khoản thu</th>
                <th className="px-5 py-3 font-semibold">Số tiền cần thu</th>
                <th className="px-5 py-3 font-semibold">Trạng thái</th>
                <th className="px-5 py-3 font-semibold text-center">Thao tác thanh toán</th>
            </tr>
        </thead>
        <tbody className="divide-y divide-[#edf2f0]">
            {filtered.map((p) => {
                const grouped = p.collectGroup?.receipts ?? [];
                const serviceTitle =
                    (p.type === 'EXAMINATION_FEE'
                        ? `Khám bệnh (${p.roomName || 'Phòng khám'})`
                        : `Chỉ định CLS (${p.items?.length || 1} dịch vụ)`)
                    + (grouped.length ? ` + ${grouped.length} phiếu khác` : '');

                return (
                    <tr key={p.id} className="hover:bg-[#f8fbfa] transition">
                        <td className="px-5 py-4">
                            <Link to={p.id} className="font-semibold text-teal-700 hover:underline">
                                {p.paymentCode}
                            </Link>
                            {grouped.map((other) => (
                                <p key={other.id} className="mt-0.5 text-xs font-semibold text-teal-700">
                                    + {other.paymentCode}
                                </p>
                            ))}
                            {p.sovaovien && (
                                <p className="mt-0.5 text-xs text-[#8c9da6]">Số VV: {p.sovaovien}</p>
                            )}
                            {p.receiptNumber && (
                                <p className="mt-0.5 text-xs font-mono text-teal-600">BL: {p.receiptNumber}</p>
                            )}
                        </td>
                        <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">{p.patientName}</p>
                            <p className="mt-0.5 text-xs text-[#60737d]">
                                {p.patientCode} {p.patientGender ? `• ${p.patientGender}` : ''}
                            </p>
                        </td>
                        <td className="px-5 py-4">
                            <TypeBadge type={p.type} grouped={grouped.length > 0} />
                        </td>
                        <td className="px-5 py-4">
                            <p className="font-medium text-slate-700">{serviceTitle}</p>
                            {p.items && p.items.length > 0 && (
                                <p className="mt-0.5 text-xs text-slate-400 truncate max-w-xs">
                                    {p.items.map((i) => i.tenchidinh).join(', ')}
                                </p>
                            )}
                        </td>
                        <td className="px-5 py-4 font-bold text-slate-900 tabular-nums">
                            {money(collectAmount(p))}
                        </td>
                        <td className="px-5 py-4">
                            <StatusBadge value={p.status} />
                        </td>
                        <td className="px-5 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                                {p.status === 'PENDING' && p.awaitingConclusion ? (
                                    <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800" title={MSG.AWAITS_CONCLUSION}>{AWAITING_CONCLUSION_LABEL}</span>
                                ) : p.status === 'PENDING' ? (
                                    <>
                                        <button
                                            onClick={() => setCashModalPayment(p)}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                                            title="Thu tiền mặt tại quầy"
                                        >
                                            <Banknote size={14} />
                                            Tiền mặt
                                        </button>
                                        <button
                                            onClick={() => handleOpenPayosQr(p)}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-700"
                                            title="Thanh toán chuyển khoản quét QR PayOS"
                                        >
                                            <QrCode size={14} />
                                            QR PayOS
                                        </button>
                                    </>
                                ) : (
                                    <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                                        <CheckCircle2 size={14} />
                                        {p.paymentMethod === 'BANK_TRANSFER' ? 'Chuyển khoản' : 'Tiền mặt'}
                                    </span>
                                )}
                                <Link
                                    to={p.id}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    <Eye size={13} />
                                    Chi tiết
                                </Link>
                            </div>
                        </td>
                    </tr>
                );
            })}
            {filtered.length === 0 && (
                <tr>
                    <td colSpan="7" className="px-5 py-12 text-center text-sm text-[#60737d]">
                        {loading ? 'Đang tải dữ liệu...' : SEARCH_MSG.NO_RESULT}
                    </td>
                </tr>
            )}
        </tbody>
    </table>
  );
}
