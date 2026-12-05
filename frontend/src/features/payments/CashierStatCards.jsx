import { formatMoney } from './paymentData';
export function CashierStatCards({ stats }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Cho thu tien kham Lan 1 */}
        <article className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Tiền khám (Lần 1)</p>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">Lễ tân gửi sang</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight text-amber-600">
                {String(stats.pendingExam).padStart(2, '0')}
            </p>
            <p className="mt-1 text-xs text-[#60737d]">Lượt khám mới cần thu tiền để vào khám</p>
        </article>

        {/* Cho thu tien CLS Lan 2 */}
        <article className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">Cận lâm sàng (Lần 2)</p>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">Bác sĩ chỉ định</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight text-indigo-600">
                {String(stats.pendingPara).padStart(2, '0')}
            </p>
            <p className="mt-1 text-xs text-[#60737d]">Đơn CLS cần thu tiền để đi xét nghiệm</p>
        </article>

        {/* Da thanh toan hom nay */}
        <article className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Đã thu hôm nay</p>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">Hoàn tất</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-600">
                {String(stats.paidCount).padStart(2, '0')}
            </p>
            <p className="mt-1 text-xs text-[#60737d]">Số giao dịch đã ghi nhận</p>
        </article>

        {/* Tong doanh thu */}
        <article className="rounded-2xl border border-teal-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Tổng doanh thu</p>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700">Thực thu</span>
            </div>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-teal-700">
                {formatMoney(stats.totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-[#60737d]">Doanh thu tiền mặt & PayOS</p>
        </article>
    </section>
  );
}
