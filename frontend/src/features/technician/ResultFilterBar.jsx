import { Search, ChevronDown, RefreshCw, RotateCcw } from 'lucide-react';

export function ResultFilterBar({ doctorRoomFilter, doctorRoomsList, handleRefresh, handleResetFilters, loading, refreshing, searchQuery, setDoctorRoomFilter, setSearchQuery, setStatusFilter, statusFilter }) {
  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
      {/* 4.1. Ô tìm kiếm chính */}
      <div className="relative flex-1 lg:max-w-2xl">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm kiếm theo Mã bệnh nhân, Mã phiếu, Họ tên, số CCCD hoặc BHYT..."
          className="w-full h-10 pl-10 pr-8 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            ✕
          </button>
        )}
      </div>

      {/* 4.2. Dropdown lọc trạng thái */}
      <div className="relative min-w-[170px]">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full h-10 px-3 pr-8 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer appearance-none"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PENDING">Chờ nhập kết quả</option>
          <option value="DRAFT">Đang lưu nháp</option>
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      {/* 4.3. Dropdown lọc phòng gửi chỉ định */}
      <div className="relative min-w-[210px]">
        <select
          value={doctorRoomFilter}
          onChange={(e) => setDoctorRoomFilter(e.target.value)}
          className="w-full h-10 px-3 pr-8 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer appearance-none"
        >
          <option value="ALL">Tất cả phòng gửi chỉ định</option>
          {doctorRoomsList.map((room) => (
            <option key={room} value={room}>
              {room}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      {/* 4.4. Nút Làm mới (Refresh) */}
      <button
        type="button"
        onClick={handleRefresh}
        disabled={loading || refreshing}
        className="h-10 px-3.5 inline-flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-2xs shrink-0 disabled:opacity-50"
        title="Làm mới danh sách kết quả"
      >
        <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline">Làm mới</span>
      </button>

      {/* 4.5. Nút Đặt lại (Reset) */}
      <button
        type="button"
        onClick={handleResetFilters}
        className="h-10 px-4 inline-flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-2xs shrink-0"
        title="Đặt lại toàn bộ bộ lọc"
      >
        <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
        <span>Đặt lại</span>
      </button>
    </div>
  );
}
