import { Search } from 'lucide-react';

export function PaymentFilterBar({ fromDate, search, searchError, setFromDate, setSearch, setStatusFilter, setToDate, statusFilter, toDate, totalElements }) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#edf2f0] p-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
            <h2 className="text-lg font-semibold text-slate-800">Danh sách phiếu thanh toán viện phí</h2>
            <p className="mt-1 text-sm text-[#60737d]">Tìm thấy {totalElements} phiếu phù hợp.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[#60737d]">Tìm kiếm</span>
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Số phiếu, mã lượt khám, mã BN, họ tên"
                        aria-describedby={searchError ? 'payment-search-error' : undefined}
                        className="min-h-10 w-full rounded-xl border border-[#d5e0dc] pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                    />
                </div>
                {searchError && (
                    <span id="payment-search-error" role="alert" className="mt-1 block text-xs text-red-600">{searchError}</span>
                )}
            </label>
            <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[#60737d]">Từ ngày</span>
                <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="min-h-10 w-full rounded-xl border border-[#d5e0dc] bg-white px-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                />
            </label>
            <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[#60737d]">Đến ngày</span>
                <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="min-h-10 w-full rounded-xl border border-[#d5e0dc] bg-white px-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                />
            </label>
            <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[#60737d]">Trạng thái</span>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="min-h-10 w-full rounded-xl border border-[#d5e0dc] bg-white px-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="PENDING">Chờ thanh toán</option>
                    <option value="PAID">Đã thanh toán</option>
                </select>
            </label>
        </div>
    </div>
  );
}
