export function AfternoonOnlyCell({ afternoonItem, afternoonRole, afternoonTimeLabel, canEditAfternoon, day, isAfternoonPast, isRoomInactive, onAddDutySlot, onEditDuty, room }) {
  return (
    <div>
      {afternoonItem ? (
        <div
          onClick={() => onEditDuty(afternoonItem)}
          className={`bg-[#f0f9ff] border border-sky-300 rounded-lg p-2.5 text-xs flex items-center justify-between gap-2 select-none transition-all truncate cursor-pointer hover:bg-sky-100 hover:border-sky-400 hover:shadow-2xs ${
            isRoomInactive ? 'opacity-70' : ''
          }`}
          title={`Ca Chiều (${afternoonTimeLabel}): ${afternoonItem.staffName} ${
            afternoonRole ? `(${afternoonRole})` : ''
          }${isAfternoonPast ? ' (Đã kết thúc)' : ''}${
            isRoomInactive ? ' - Phòng tạm ngừng' : ''
          }`}
        >
          <span className="font-bold text-sky-950 text-xs truncate">
            {afternoonItem.staffName}
          </span>
          {afternoonRole && (
            <span className="text-sky-700 font-medium text-[11px] shrink-0">
              ({afternoonRole})
            </span>
          )}
        </div>
      ) : isAfternoonPast ? (
        /* Ca chiều trong quá khứ và chưa phân công: ẩn, không click được */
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
      ) : canEditAfternoon ? (
        <div
          onClick={() =>
            onAddDutySlot(room.id, day.dateStr, 'AFTERNOON')
          }
          className="bg-[#f8fcff] border border-dashed border-sky-300 rounded-lg p-2.5 text-xs flex items-center justify-center gap-2 transition-colors select-none cursor-pointer hover:bg-sky-100/70 hover:border-sky-400"
          title="Nhấn để phân công ca chiều"
        >
          <span className="text-sky-700/80 font-medium text-xs">
            [Chưa phân công]
          </span>
        </div>
      ) : (
        <div
          className="bg-[#f8fcff]/60 border border-sky-200/50 rounded-lg p-2.5 text-xs flex items-center justify-center gap-2 select-none cursor-default"
          title="Ca chiều chưa phân công"
        >
          <span className="text-sky-600/50 font-normal text-xs">
            [Chưa phân công]
          </span>
        </div>
      )}
    </div>
  );
}
