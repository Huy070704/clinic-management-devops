export function MorningOnlyCell({ canEditMorning, day, isMorningPast, isRoomInactive, morningItem, morningRole, morningTimeLabel, onAddDutySlot, onEditDuty, room }) {
  return (
    <div>
      {morningItem ? (
        <div
          onClick={() => onEditDuty(morningItem)}
          className={`bg-[#fffbeb] border border-amber-300 rounded-lg p-2.5 text-xs flex items-center justify-between gap-2 select-none transition-all truncate cursor-pointer hover:bg-amber-100 hover:border-amber-400 hover:shadow-2xs ${
            isRoomInactive ? 'opacity-70' : ''
          }`}
          title={`Ca Sáng (${morningTimeLabel}): ${morningItem.staffName} ${
            morningRole ? `(${morningRole})` : ''
          }${isMorningPast ? ' (Đã kết thúc)' : ''}${
            isRoomInactive ? ' - Phòng tạm ngừng' : ''
          }`}
        >
          <span className="font-bold text-amber-950 text-xs truncate">
            {morningItem.staffName}
          </span>
          {morningRole && (
            <span className="text-amber-700 font-medium text-[11px] shrink-0">
              ({morningRole})
            </span>
          )}
        </div>
      ) : isMorningPast ? (
        /* Ca sáng trong quá khứ và chưa phân công: ẩn, không click được */
        <div className="h-[38px] flex items-center justify-center select-none text-slate-300 text-xs">
          -
        </div>
      ) : isRoomInactive ? (
        /* Phòng đang tạm khóa: hiện mờ mờ không click được */
        <div
          className="bg-slate-100/70 border border-dashed border-slate-200/90 rounded-lg p-2.5 text-xs flex items-center justify-center gap-2 select-none cursor-not-allowed opacity-50"
          title="Phòng đang tạm ngừng hoạt động - Không thể phân công"
        >
          <span className="text-slate-400 font-normal text-xs">
            [Chưa phân công]
          </span>
        </div>
      ) : canEditMorning ? (
        <div
          onClick={() =>
            onAddDutySlot(room.id, day.dateStr, 'MORNING')
          }
          className="bg-[#fffdf5] border border-dashed border-amber-300 rounded-lg p-2.5 text-xs flex items-center justify-center gap-2 transition-colors select-none cursor-pointer hover:bg-amber-100/70 hover:border-amber-400"
          title="Nhấn để phân công ca sáng"
        >
          <span className="text-amber-700/80 font-medium text-xs">
            [Chưa phân công]
          </span>
        </div>
      ) : (
        <div
          className="bg-[#fffdf5]/60 border border-amber-200/50 rounded-lg p-2.5 text-xs flex items-center justify-center gap-2 select-none cursor-default"
          title="Ca sáng chưa phân công"
        >
          <span className="text-amber-600/50 font-normal text-xs">
            [Chưa phân công]
          </span>
        </div>
      )}
    </div>
  );
}
