export function AllShiftsCell({ afternoonItem, afternoonRole, afternoonTimeLabel, canEditAfternoon, canEditMorning, day, isAfternoonPast, isMorningPast, isRoomInactive, morningItem, morningRole, morningTimeLabel, onAddDutySlot, onEditDuty, room }) {
  return (
    <div className="space-y-1.5 flex flex-col justify-center">
      {/* Slot Sáng (Dòng 1: Toàn bộ tông vàng) */}
      {morningItem ? (
        <div
          onClick={() => onEditDuty(morningItem)}
          className={`bg-[#fffbeb] border border-amber-300 rounded-md p-1.5 text-xs flex items-center justify-between gap-1 select-none transition-all truncate cursor-pointer hover:bg-amber-100 hover:border-amber-400 hover:shadow-2xs ${
            isRoomInactive ? 'opacity-70' : ''
          }`}
          title={`Ca Sáng (${morningTimeLabel}): ${morningItem.staffName} ${
            morningRole ? `(${morningRole})` : ''
          }${isMorningPast ? ' (Đã kết thúc)' : ''}${
            isRoomInactive ? ' - Phòng tạm ngừng' : ''
          }`}
        >
          <span className="font-bold text-amber-950 truncate text-[11px]">
            {morningItem.staffName}
          </span>
          {morningRole && (
            <span className="text-amber-700 font-medium text-[10.5px] shrink-0">
              ({morningRole})
            </span>
          )}
        </div>
      ) : isMorningPast ? (
        /* Ca sáng trong quá khứ và chưa phân công: ẩn, không click được */
        <div className="h-[27px] flex items-center justify-center select-none text-slate-300 text-xs">
          -
        </div>
      ) : isRoomInactive ? (
        /* Phòng đang tạm khóa: hiện mờ mờ không click được */
        <div
          className="bg-slate-100/70 border border-dashed border-slate-200/90 rounded-md p-1.5 text-xs flex items-center justify-center gap-1 select-none cursor-not-allowed opacity-50"
          title="Phòng đang tạm ngừng hoạt động - Không thể phân công"
        >
          <span className="text-slate-400 font-normal text-[11px] truncate">
            [Chưa phân công]
          </span>
        </div>
      ) : canEditMorning ? (
        <div
          onClick={() =>
            onAddDutySlot(room.id, day.dateStr, 'MORNING')
          }
          className="bg-[#fffdf5] border border-dashed border-amber-300 rounded-md p-1.5 text-xs flex items-center justify-center gap-1 transition-colors select-none cursor-pointer hover:bg-amber-100/70 hover:border-amber-400"
          title="Nhấn để phân công ca sáng"
        >
          <span className="text-amber-700/80 font-medium text-[11px] truncate">
            [Chưa phân công]
          </span>
        </div>
      ) : (
        <div
          className="bg-[#fffdf5]/60 border border-amber-200/50 rounded-md p-1.5 text-xs flex items-center justify-center gap-1 select-none cursor-default"
          title="Ca sáng chưa phân công"
        >
          <span className="text-amber-600/50 font-normal text-[11px] truncate">
            [Chưa phân công]
          </span>
        </div>
      )}

      {/* Slot Chiều (Dòng 2: Toàn bộ tông xanh) */}
      {afternoonItem ? (
        <div
          onClick={() => onEditDuty(afternoonItem)}
          className={`bg-[#f0f9ff] border border-sky-300 rounded-md p-1.5 text-xs flex items-center justify-between gap-1 select-none transition-all truncate cursor-pointer hover:bg-sky-100 hover:border-sky-400 hover:shadow-2xs ${
            isRoomInactive ? 'opacity-70' : ''
          }`}
          title={`Ca Chiều (${afternoonTimeLabel}): ${afternoonItem.staffName} ${
            afternoonRole ? `(${afternoonRole})` : ''
          }${isAfternoonPast ? ' (Đã kết thúc)' : ''}${
            isRoomInactive ? ' - Phòng tạm ngừng' : ''
          }`}
        >
          <span className="font-bold text-sky-950 truncate text-[11px]">
            {afternoonItem.staffName}
          </span>
          {afternoonRole && (
            <span className="text-sky-700 font-medium text-[10.5px] shrink-0">
              ({afternoonRole})
            </span>
          )}
        </div>
      ) : isAfternoonPast ? (
        /* Ca chiều trong quá khứ và chưa phân công: ẩn, không click được */
        <div className="h-[27px] flex items-center justify-center select-none text-slate-300 text-xs">
          -
        </div>
      ) : isRoomInactive ? (
        /* Phòng đang tạm khóa: hiện mờ mờ không click được */
        <div
          className="bg-slate-100/70 border border-dashed border-slate-200/90 rounded-md p-1.5 text-xs flex items-center justify-center gap-1 select-none cursor-not-allowed opacity-50"
          title="Phòng đang tạm ngừng hoạt động - Không thể phân công"
        >
          <span className="text-slate-400 font-normal text-[11px] truncate">
            [Chưa phân công]
          </span>
        </div>
      ) : canEditAfternoon ? (
        <div
          onClick={() =>
            onAddDutySlot(room.id, day.dateStr, 'AFTERNOON')
          }
          className="bg-[#f8fcff] border border-dashed border-sky-300 rounded-md p-1.5 text-xs flex items-center justify-center gap-1 transition-colors select-none cursor-pointer hover:bg-sky-100/70 hover:border-sky-400"
          title="Nhấn để phân công ca chiều"
        >
          <span className="text-sky-700/80 font-medium text-[11px] truncate">
            [Chưa phân công]
          </span>
        </div>
      ) : (
        <div
          className="bg-[#f8fcff]/60 border border-sky-200/50 rounded-md p-1.5 text-xs flex items-center justify-center gap-1 select-none cursor-default"
          title="Ca chiều chưa phân công"
        >
          <span className="text-sky-600/50 font-normal text-[11px] truncate">
            [Chưa phân công]
          </span>
        </div>
      )}
    </div>
  );
}
