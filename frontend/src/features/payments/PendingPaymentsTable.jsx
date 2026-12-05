import { RefreshCw, CheckCircle2, Building2, Banknote, QrCode, FileText } from 'lucide-react';
import { MSG, AWAITING_CONCLUSION_LABEL } from './paymentData';
import { Link } from 'react-router';
import { formatMoney, formatDate } from './paymentData';

export function PendingPaymentsTable({ handleOpenCashModal, handleOpenQrModal, loading, pendingPageRows }) {
  return (
    <table className="w-full min-w-[950px] text-left text-sm">
        <thead className="bg-[#f8fbfa] text-xs font-semibold uppercase tracking-wider text-[#60737d]">
            <tr>
                <th className="px-5 py-3.5">Mã phiếu / Số vào viện</th>
                <th className="px-5 py-3.5">Bệnh nhân</th>
                <th className="px-5 py-3.5">Nguồn đơn & Giai đoạn</th>
                <th className="px-5 py-3.5">Phòng khám</th>
                <th className="px-5 py-3.5">Số tiền cần thu</th>
                <th className="px-5 py-3.5">Thời gian gửi</th>
                <th className="px-5 py-3.5 text-right">Tạo đơn / Thu tiền</th>
            </tr>
        </thead>

        <tbody className="divide-y divide-[#edf2f0]">
            {loading ? (
                <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                        <RefreshCw className="mx-auto h-6 w-6 animate-spin text-teal-600" />
                        <p className="mt-2 text-sm font-medium">Đang tải dữ liệu phiếu thu...</p>
                    </td>
                </tr>
            ) : pendingPageRows.length === 0 ? (
                <tr>
                    <td colSpan={7} className="py-14 text-center">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
                        <p className="mt-2 text-base font-semibold text-slate-800">Không có đơn chờ thanh toán nào</p>
                        <p className="text-sm text-slate-500">
                            Toàn bộ lượt khám chuyển sang từ Lễ tân và Bác sĩ đã được xử lý xong.
                        </p>
                    </td>
                </tr>
            ) : (
                pendingPageRows.map((payment) => {
                    const pType = payment.type || payment.paymentType;
                    const isExam = pType === 'EXAMINATION_FEE';
                    const amountToPay = payment.patientTotalAmount ?? payment.totalAmount ?? payment.amount ?? 0;
                    const soVaoVienCode = payment.sovaovien || payment.soVaoVien;

                    return (
                        <tr key={payment.id} className="transition hover:bg-[#f8fbfa]">
                            {/* Ma phieu / So vao vien */}
                            <td className="px-5 py-4">
                                <p className="font-mono text-xs font-bold text-teal-800">
                                    {payment.paymentCode}
                                </p>
                                {soVaoVienCode && (
                                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                                        VV: {soVaoVienCode}
                                    </p>
                                )}
                            </td>

                            {/* Thong tin benh nhan */}
                            <td className="px-5 py-4">
                                <p className="font-semibold text-[#142534]">
                                    {payment.patientName || 'Bệnh nhân'}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Mã BN: {payment.patientCode || '—'} {payment.patientPhone ? `• ${payment.patientPhone}` : ''}
                                </p>
                            </td>

                            {/* Nguon don & Giai doan */}
                            <td className="px-5 py-4">
                                {isExam ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-inset ring-amber-200">
                                        <span>📋</span> Lễ tân gửi sang (Tiền khám Lần 1)
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 ring-1 ring-inset ring-indigo-200">
                                        <span>🔬</span> Bác sĩ chỉ định (CLS Lần 2)
                                    </span>
                                )}
                            </td>

                            {/* Phong kham */}
                            <td className="px-5 py-4 text-xs font-medium text-slate-700">
                                <div className="flex items-center gap-1.5">
                                    <Building2 className="h-3.5 w-3.5 text-slate-400" />
                                    <span>{payment.roomName || 'Phòng khám chỉ định'}</span>
                                </div>
                            </td>

                            {/* So tien can thu */}
                            <td className="px-5 py-4">
                                <p className="text-base font-bold tabular-nums text-teal-700">
                                    {formatMoney(amountToPay)}
                                </p>
                            </td>

                            {/* Thoi gian */}
                            <td className="px-5 py-4 text-xs text-slate-500">
                                {formatDate(payment.createdAt)}
                            </td>

                            {/* Thao tac tao don & thu tien */}
                            <td className="px-5 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                    {payment.awaitingConclusion ? (
                                        <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800" title={MSG.AWAITS_CONCLUSION}>{AWAITING_CONCLUSION_LABEL}</span>
                                    ) : (
                                    <>
                                    <button
                                        type="button"
                                        onClick={() => handleOpenCashModal(payment)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                                        title="Thu tiền mặt tại quầy"
                                    >
                                        <Banknote className="h-4 w-4" />
                                        Tiền mặt
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleOpenQrModal(payment)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
                                        title="Tạo mã PayOS VietQR chuyển khoản"
                                    >
                                        <QrCode className="h-4 w-4" />
                                        PayOS QR
                                    </button>
                                    </>
                                    )}

                                    <Link
                                        to={`payments/${payment.id}`}
                                        className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                        title="Xem chi tiết các khoản mục"
                                    >
                                        <FileText className="h-4 w-4" />
                                    </Link>
                                </div>
                            </td>
                        </tr>
                    );
                })
            )}
        </tbody>
    </table>
  );
}
