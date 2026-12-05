import { RefreshCw, FileText } from 'lucide-react';
import { Link } from 'react-router';
import { formatMoney, formatDate } from './paymentData';

export function PaidPaymentsTable({ loading, paidRows }) {
  return (
    <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-[#f8fbfa] text-xs font-semibold uppercase text-slate-500">
            <tr>
                <th className="px-5 py-3">Mã phiếu</th>
                <th className="px-5 py-3">Bệnh nhân</th>
                <th className="px-5 py-3">Loại dịch vụ</th>
                <th className="px-5 py-3">Số tiền</th>
                <th className="px-5 py-3">Thời gian thanh toán</th>
                <th className="px-5 py-3 text-right">Trạng thái</th>
            </tr>
        </thead>
        <tbody className="divide-y divide-[#edf2f0]">
            {loading ? (
                <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                        <RefreshCw className="mx-auto h-6 w-6 animate-spin text-teal-600" />
                        <p className="mt-2 text-sm font-medium">Đang tải dữ liệu phiếu thu...</p>
                    </td>
                </tr>
            ) : paidRows.length === 0 ? (
                <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                        Chưa có phiếu nào đã thu tiền.
                    </td>
                </tr>
            ) : (
                paidRows.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-800">
                            {p.paymentCode}
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-900">
                            {p.patientName}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-600">
                            {(p.type || p.paymentType) === 'EXAMINATION_FEE' ? 'Tiền khám (Lần 1)' : 'Cận lâm sàng (Lần 2)'}
                        </td>
                        <td className="px-5 py-3 font-bold tabular-nums text-teal-700">
                            {formatMoney(p.patientTotalAmount ?? p.totalAmount ?? p.amount ?? 0)}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-500">
                            {formatDate(p.paidAt ?? p.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                                <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                                    Đã thanh toán
                                </span>
                                <Link
                                    to={`payments/${p.id}`}
                                    className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                    title="Xem chi tiết phiếu thu"
                                >
                                    <FileText className="h-4 w-4" />
                                </Link>
                            </div>
                        </td>
                    </tr>
                ))
            )}
        </tbody>
    </table>
  );
}
