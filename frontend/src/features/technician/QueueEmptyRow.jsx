import { SkipForward, Search, Clock, ListOrdered } from 'lucide-react';

const MSG01 = 'Không tìm thấy kết quả.';

const MSG92 = 'Chưa có dữ liệu để hiển thị.';

export function QueueEmptyRow({ activeTab, currentRoom, handleResetFilters, searchQuery, setActiveTab, skippedList, statusFilter, unconfirmedList }) {
  return (
    <tr>
      <td colSpan={10} className="py-12 text-center text-slate-400 space-y-2">
        {activeTab === 'skipped' ? (
          skippedList.length === 0 ? (
            <>
              <SkipForward className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                {MSG92}
              </p>
              <p className="text-xs text-slate-400">
                Phòng máy hôm nay chưa ghi nhận bệnh nhân nào bị bỏ qua do vắng mặt.
              </p>
            </>
          ) : (
            <>
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                {MSG01}
              </p>
              <p className="text-xs text-slate-400">
                Không có bệnh nhân bị bỏ qua nào khớp với từ khóa tìm kiếm hoặc bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-[#0d9488] font-bold hover:underline cursor-pointer block mx-auto mt-2"
              >
                Xóa bộ lọc
              </button>
            </>
          )
        ) : activeTab === 'waiting_unconfirmed' ? (
          <>
            <Clock className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold">
              {searchQuery
                ? 'Không tìm thấy bệnh nhân nào phù hợp với từ khóa tìm kiếm.'
                : `Hiện không có bệnh nhân nào đang chờ tiếp nhận / chưa đến tại ${currentRoom?.name || 'phòng'}.`}
            </p>
            <p className="text-xs text-slate-400">
              Tất cả các ca chỉ định đến phòng máy này đã được xác nhận có mặt.
            </p>
          </>
        ) : (
          <>
            <ListOrdered className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold">
              {searchQuery || statusFilter !== 'ALL'
                ? 'Không có chỉ định nào phù hợp với bộ lọc trong hàng đợi.'
                : 'Hàng đợi vào phòng hiện đang trống.'}
            </p>
            <p className="text-xs text-slate-400">
              Chưa có bệnh nhân nào có mặt ngoài cửa phòng. Chuyển sang tab &quot;Chờ tiếp nhận / Chưa đến&quot; để bấm xác nhận khi bệnh nhân tới.
            </p>
            {unconfirmedList.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('waiting_unconfirmed')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-all cursor-pointer shadow-2xs mt-1"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Xem danh sách chờ tiếp nhận ({unconfirmedList.length})</span>
              </button>
            )}
          </>
        )}
        {searchQuery && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs text-[#0d9488] font-bold hover:underline cursor-pointer block mx-auto mt-2"
          >
            Đặt lại bộ lọc tìm kiếm
          </button>
        )}
      </td>
    </tr>
  );
}
