import VisitBillTable from './VisitBillTable';
import { collectAmount } from './paymentData';
import { money } from './paymentData';

export function BillItemsSection({ payment }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#e3ece9] bg-white shadow-sm">
        <div className="border-b border-[#edf2f0] p-5">
            <h2 className="text-lg font-bold text-slate-800">
                {payment.visitBill ? 'Bảng kê chi phí cả lượt khám' : 'Bảng chi tiết các dịch vụ thu phí'}
            </h2>
            <p className="mt-0.5 text-xs text-[#60737d]">
                {payment.visitBill
                    ? 'BHYT tính trên tổng chi phí cả lượt khám: khám lâm sàng và các dịch vụ cận lâm sàng'
                    : payment.type === 'EXAMINATION_FEE'
                        ? 'Phí khám bệnh ban đầu tại phòng khám'
                        : 'Các dịch vụ cận lâm sàng (xét nghiệm, siêu âm, chẩn đoán hình ảnh) do Bác sĩ chỉ định'}
            </p>
        </div>

        {payment.visitBill ? (
            <div className="overflow-x-auto">
                <VisitBillTable bill={payment.visitBill} currentAmount={collectAmount(payment)} />
            </div>
        ) : (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-[#f8fbfa] text-xs uppercase tracking-wide text-[#60737d]">
                    <tr>
                        <th className="px-5 py-3 font-semibold">STT</th>
                        <th className="px-5 py-3 font-semibold">Tên dịch vụ</th>
                        <th className="px-5 py-3 font-semibold">Mã DV</th>
                        <th className="px-5 py-3 text-right font-semibold">Số lượng</th>
                        <th className="px-5 py-3 text-right font-semibold">Đơn giá</th>
                        <th className="px-5 py-3 text-right font-semibold">BHYT trả</th>
                        <th className="px-5 py-3 text-right font-semibold">Bệnh nhân trả</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#edf2f0]">
                    {payment.items && payment.items.length > 0 ? (
                        payment.items.map((item, index) => (
                            <tr key={item.id} className="hover:bg-slate-50/50">
                                <td className="px-5 py-3.5 text-slate-400 font-medium">{index + 1}</td>
                                <td className="px-5 py-3.5 font-semibold text-slate-800">{item.tenchidinh}</td>
                                <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{item.serviceCode}</td>
                                <td className="px-5 py-3.5 text-right font-medium">{item.soluong}</td>
                                <td className="px-5 py-3.5 text-right tabular-nums text-slate-600">{money(item.dongia)}</td>
                                <td className="px-5 py-3.5 text-right tabular-nums text-slate-400">{money(item.bhytChitra)}</td>
                                <td className="px-5 py-3.5 text-right tabular-nums font-bold text-slate-800">
                                    {money(item.benhnhanphaitra)}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="7" className="px-5 py-6 text-center text-slate-400">
                                Không có danh sách chi tiết dịch vụ.
                            </td>
                        </tr>
                    )}
                    <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
                        <td colSpan="6" className="px-5 py-4 text-right text-slate-700">
                            TỔNG CỘNG THANH TOÁN:
                        </td>
                        <td className="px-5 py-4 text-right text-lg text-teal-800 tabular-nums">
                            {money(payment.patientTotalAmount)}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        )}
    </section>
  );
}
