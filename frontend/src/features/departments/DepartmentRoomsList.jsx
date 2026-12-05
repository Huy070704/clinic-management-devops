import { DoorOpen } from 'lucide-react';

export function DepartmentRoomsList({ departmentRooms }) {
  return (
    <div className="space-y-3.5 pt-1">
      {/* Danh sách phòng chức năng trực thuộc khoa */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
            <DoorOpen className="w-4 h-4 text-[#0d9488]" />
            <span>Danh sách phòng chức năng trực thuộc</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-teal-50 text-[#0d9488] border border-teal-200/70">
              {departmentRooms.length} phòng
            </span>
          </div>
        </div>

        {departmentRooms.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 text-xs">
            Chuyên khoa này hiện chưa có phòng chức năng nào trực thuộc.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-700 font-semibold">
                  <th className="py-2.5 px-3">Mã phòng</th>
                  <th className="py-2.5 px-3">Tên phòng</th>
                  <th className="py-2.5 px-3">Vị trí buồng</th>
                  <th className="py-2.5 px-3 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {departmentRooms.map((room) => {
                  const isRoomActive = room.status === 'ACTIVE';
                  return (
                    <tr key={room.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-700 whitespace-nowrap">
                        {room.code}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {room.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                        {room.location || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                            isRoomActive
                              ? 'bg-[#e3f6ec] text-[#1f9d68] border-[#c6ebd8]'
                              : 'bg-[#fde9eb] text-[#d93b4a] border-[#f9cfd4]'
                          }`}
                        >
                          {isRoomActive ? 'Đang hoạt động' : 'Tạm ngưng'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
