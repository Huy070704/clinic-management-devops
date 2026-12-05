import { Search, ChevronDown, RotateCcw } from 'lucide-react';

export function QueueToolbar({ activeTab, doctorRoomFilter, doctorRoomsList, handleResetFilters, searchQuery, setDoctorRoomFilter, setSearchQuery, setSkippedInsuranceFilter, setSkippedPage, setStatusFilter, skippedInsuranceFilter, statusFilter }) {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-1">
      {/* Input Tìm kiếm */}
      <div className="relative w-full md:flex-1">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (activeTab === 'skipped') setSkippedPage(1);
          }}
          placeholder={
            activeTab === 'skipped'
              ? 'Tìm theo Tên bệnh nhân, Mã BN, Số thẻ BHYT, CCCD...'
              : activeTab === 'waiting_unconfirmed'
              ? 'Tìm theo Mã bệnh nhân (Patient ID), Mã phiếu, Họ tên, CCCD để xác nhận có mặt...'
              : 'Tìm theo Mã bệnh nhân (Patient ID), STT, Mã phiếu, Họ tên, CCCD...'
          }
          className="w-full h-10 pl-10 pr-4 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0d9488] focus:bg-white transition-all"
        />
      </div>

      {/* Dropdowns lọc */}
      <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
        {/* Tab 3: Bộ lọc loại khám (Lọc loại khám: Tất cả loại khám, BHYT, Dịch vụ) */}
        {activeTab === 'skipped' && (
          <div className="relative min-w-[145px]">
            <select
              value={skippedInsuranceFilter}
              onChange={(e) => {
                setSkippedInsuranceFilter(e.target.value);
                setSkippedPage(1);
              }}
              className="w-full h-10 pl-3 pr-8 bg-white border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0d9488] cursor-pointer appearance-none shadow-2xs"
            >
              <option value="ALL">Tất cả loại khám</option>
              <option value="BHYT">BHYT</option>
              <option value="SERVICE">Dịch vụ</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        )}

        {/* Bộ lọc trạng thái (chỉ áp dụng ở Tab 2 vì Tab 1 toàn bộ là ca chưa đến, Tab 3 là ca đã bỏ qua) */}
        {activeTab === 'active_queue' && (
          <div className="relative min-w-[145px]">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 pl-3 pr-8 bg-white border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0d9488] cursor-pointer appearance-none shadow-2xs"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="WAITING">Đang chờ gọi</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        )}

        {/* Bộ lọc phòng khám chỉ định */}
        <div className="relative min-w-[170px]">
          <select
            value={doctorRoomFilter}
            onChange={(e) => {
              setDoctorRoomFilter(e.target.value);
              if (activeTab === 'skipped') setSkippedPage(1);
            }}
            className="w-full h-10 pl-3 pr-8 bg-white border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0d9488] cursor-pointer appearance-none shadow-2xs"
          >
            <option value="ALL">Tất cả phòng gửi chỉ định</option>
            {doctorRoomsList.map((roomName) => (
              <option key={roomName} value={roomName}>
                {roomName}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Nút Đặt lại / Xóa bộ lọc */}
        <button
          type="button"
          onClick={handleResetFilters}
          className="h-10 px-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-xl transition-all cursor-pointer shadow-2xs"
          title="Xóa nhanh tất cả bộ lọc và quay về trang 1"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          <span>{activeTab === 'skipped' ? 'Xóa bộ lọc' : 'Đặt lại'}</span>
        </button>
      </div>
    </div>
  );
}
