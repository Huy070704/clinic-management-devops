import { useState, useMemo, Fragment } from 'react';
import { getVietnamTodayStr, isShiftPast } from '../../utils/vietnamTimeUtils';
import { AfternoonOnlyCell } from './AfternoonOnlyCell';
import { MorningOnlyCell } from './MorningOnlyCell';
import { AllShiftsCell } from './AllShiftsCell';

/**
 * Trợ giúp lấy vai trò và chức danh hiển thị: Bác sĩ, KTV, Điều dưỡng
 */
function getStaffRole(item, staffList) {
  let role = item.staffRole;
  if (!role && item.staffAccountId && staffList?.length) {
    const s = staffList.find((it) => it.id === item.staffAccountId);
    if (s?.role) role = s.role;
  }
  const isDoctor =
    role === 'DOCTOR' ||
    (item.staffName && (item.staffName.includes('BS') || item.staffName.includes('Bác sĩ')));
  const isTech =
    role === 'TECHNICIAN' ||
    (item.staffName && item.staffName.includes('KTV'));

  if (isDoctor) return 'Bác sĩ';
  if (isTech) return 'KTV';
  if (role === 'NURSE') return 'Điều dưỡng';
  return role || '';
}

export function DutyWeeklyMatrix({
  days = [],
  roomList = [],
  staffList = [],
  scheduleItems = [],
  shiftFilter = 'ALL', // 'ALL' | 'MORNING' | 'AFTERNOON'
  shiftConfig = null,
  canEdit = false,
  onAddDutySlot, // (roomId, dateStr, shift) => void
  onEditDuty, // (item) => void
  onDeleteDuty, // (item) => void
}) {
  const todayStr = getVietnamTodayStr();

  // Trạng thái thu gọn nhóm khoa (mặc định mở rộng tất cả)
  const [collapsedDepts, setCollapsedDepts] = useState(new Set());

  // Toggle thu gọn/mở rộng 1 khoa
  const toggleDept = (deptName) => {
    setCollapsedDepts((prev) => {
      const next = new Set(prev);
      if (next.has(deptName)) {
        next.delete(deptName);
      } else {
        next.add(deptName);
      }
      return next;
    });
  };

  // Tra cứu ca trực theo Map: `${roomId}_${workDate}_${shift}` => item (dữ liệu thật từ DB, không fallback)
  const scheduleMap = useMemo(() => {
    const map = new Map();
    scheduleItems.forEach((item) => {
      if (item.roomId && item.workDate && item.shift) {
        map.set(`${item.roomId}_${item.workDate}_${item.shift}`, item);
      }
    });
    return map;
  }, [scheduleItems]);

  // Gom nhóm phòng theo Khoa (lấy trực tiếp departmentName thực tế từ DB, không gán khoa giả lập)
  const groupedRooms = useMemo(() => {
    const groups = {};
    roomList.forEach((r) => {
      const dept = r.departmentName || 'Chưa phân khoa';
      if (!groups[dept]) groups[dept] = [];
      groups[dept].push(r);
    });
    return Object.entries(groups).map(([deptName, rooms]) => ({
      deptName,
      rooms,
    }));
  }, [roomList]);

  const hasToday = useMemo(() => days.some((d) => d.dateStr === todayStr), [days, todayStr]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto max-h-[calc(100vh-250px)] relative">
        <table className="w-full table-fixed border-collapse text-left min-w-[950px]">
          {/* Cố định tỷ lệ 8 cột chuẩn 100% bằng colgroup: 1 cột phòng + 7 cột ngày */}
          <colgroup>
            <col style={{ width: '12.5%' }} />
            <col style={{ width: '12.5%' }} />
            <col style={{ width: '12.5%' }} />
            <col style={{ width: '12.5%' }} />
            <col style={{ width: '12.5%' }} />
            <col style={{ width: '12.5%' }} />
            <col style={{ width: '12.5%' }} />
            <col style={{ width: '12.5%' }} />
          </colgroup>

          {/* Header Bảng: Trục ngang là 7 ngày trong tuần */}
          <thead>
            <tr className="bg-[#f8fafc] border-b border-slate-200 text-slate-800">
              {/* Cột 1 cố định (Sticky top & left): Phòng khám */}
              <th className="sticky top-0 left-0 z-30 bg-[#f8fafc] border-r border-slate-200 py-2.5 px-2 text-center font-bold text-xs shadow-2xs">
                Phòng khám
              </th>

              {/* 7 cột ngày trong tuần (Sticky top) - Căn chỉnh thẳng hàng 100% */}
              {days.map((day, idx) => {
                const isHighlight = hasToday ? day.dateStr === todayStr : idx === 0;
                return (
                  <th
                    key={day.dateStr}
                    className="sticky top-0 z-20 bg-[#f8fafc] border-r border-slate-200 last:border-r-0 py-2 px-1 text-center"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-xs font-bold text-slate-800 leading-tight">
                        {day.label}
                      </span>
                      <div className="mt-1">
                        {isHighlight ? (
                          <span className="bg-teal-600 text-white rounded-full px-2.5 py-0.5 text-[11px] font-bold inline-block shadow-2xs">
                            {day.displayDate}
                          </span>
                        ) : (
                          <span className="text-slate-700 text-[11px] font-semibold inline-block py-0.5">
                            {day.displayDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Body Bảng: Sử dụng Fragment bên trong 1 tbody duy nhất để giữ thẳng cột 100% */}
          <tbody>
            {groupedRooms.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-400 text-xs italic">
                  Không tìm thấy phòng khám nào phù hợp.
                </td>
              </tr>
            ) : (
              groupedRooms.map(({ deptName, rooms }) => {
                const isCollapsed = collapsedDepts.has(deptName);
                const displayDeptTitle = deptName.toUpperCase().startsWith('KHOA')
                  ? deptName.toUpperCase()
                  : `KHOA ${deptName.toUpperCase()}`;

                return (
                  <Fragment key={deptName}>
                    {/* Header Nhóm Khoa: "+ KHOA NỘI", "+ KHOA NGOẠI" */}
                    <tr
                      className="bg-[#edf2f7] hover:bg-[#e2e8f0] transition-colors cursor-pointer select-none border-b border-slate-200"
                      onClick={() => toggleDept(deptName)}
                    >
                      <td colSpan={8} className="px-4 py-2">
                        <div className="flex items-center gap-1 text-slate-700 font-bold text-xs tracking-wide">
                          <span>+</span>
                          <span>{displayDeptTitle}</span>
                        </div>
                      </td>
                    </tr>

                    {/* Danh sách các phòng khám trong khoa */}
                    {!isCollapsed &&
                      rooms.map((room) => {
                        const roomCode = room.code || room.roomCode || room.name;
                        const isRoomInactive =
                          room.status === 'INACTIVE' ||
                          room.status === 'inactive' ||
                          room.isActive === false;

                        return (
                          <tr
                            key={room.id}
                            className={`${
                              isRoomInactive ? 'bg-slate-50/40 text-slate-400' : 'hover:bg-slate-50/50'
                            } transition-colors border-b border-slate-200`}
                          >
                            {/* Cột Tên/Mã Phòng cố định bên trái (Sticky left) - Căn trái chuẩn Image 2 */}
                            <td
                              className={`sticky left-0 z-10 ${
                                isRoomInactive ? 'bg-slate-50 text-slate-500' : 'bg-white text-slate-700'
                              } px-4 py-3 text-left font-semibold text-xs sm:text-sm border-r border-slate-200 align-middle shadow-2xs`}
                              title={`${room.name || room.roomName || roomCode}${isRoomInactive ? ' (Tạm ngừng)' : ''}`}
                            >
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`truncate ${isRoomInactive ? 'text-slate-500' : 'text-slate-700'}`}>
                                  {roomCode}
                                </span>
                                {isRoomInactive && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-600 border border-rose-200/80 shrink-0 select-none">
                                    Tạm ngừng
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* 7 ô giao điểm theo từng ngày trong tuần */}
                            {days.map((day, dayIdx) => {
                              const isMorningPast = isShiftPast(day.dateStr, 'MORNING', shiftConfig);
                              const canEditMorning = canEdit && !isMorningPast && !isRoomInactive;

                              const isAfternoonPast = isShiftPast(day.dateStr, 'AFTERNOON', shiftConfig);
                              const canEditAfternoon = canEdit && !isAfternoonPast && !isRoomInactive;

                              const morningTimeLabel = `${shiftConfig?.morningStartTime || '08:00'} - ${shiftConfig?.morningEndTime || '11:30'}`;
                              const afternoonTimeLabel = `${shiftConfig?.afternoonStartTime || '13:00'} - ${shiftConfig?.afternoonEndTime || '17:30'}`;

                              const morningItem = scheduleMap.get(
                                `${room.id}_${day.dateStr}_MORNING`
                              );
                              const afternoonItem = scheduleMap.get(
                                `${room.id}_${day.dateStr}_AFTERNOON`
                              );

                              const morningRole = morningItem
                                ? getStaffRole(morningItem, staffList)
                                : '';
                              const afternoonRole = afternoonItem
                                ? getStaffRole(afternoonItem, staffList)
                                : '';

                              return (
                                <td
                                  key={`${room.id}_${day.dateStr}`}
                                  className={`p-1.5 align-middle border-r border-slate-200 last:border-r-0 ${
                                    isRoomInactive ? 'bg-slate-50/50' : 'bg-white'
                                  }`}
                                >
                                  {/* Trường hợp 1: Chế độ xem Tất cả ca (2 slot Sáng & Chiều) */}
                                  {shiftFilter === 'ALL' && (
                                    <AllShiftsCell
                                      afternoonItem={afternoonItem}
                                      afternoonRole={afternoonRole}
                                      afternoonTimeLabel={afternoonTimeLabel}
                                      canEditAfternoon={canEditAfternoon}
                                      canEditMorning={canEditMorning}
                                      day={day}
                                      isAfternoonPast={isAfternoonPast}
                                      isMorningPast={isMorningPast}
                                      isRoomInactive={isRoomInactive}
                                      morningItem={morningItem}
                                      morningRole={morningRole}
                                      morningTimeLabel={morningTimeLabel}
                                      onAddDutySlot={onAddDutySlot}
                                      onEditDuty={onEditDuty}
                                      room={room}
                                    />
                                  )}

                                  {/* Trường hợp 2: Chỉ xem Ca Sáng (rộng thoáng, toàn bộ màu vàng) */}
                                  {shiftFilter === 'MORNING' && (
                                    <MorningOnlyCell
                                      canEditMorning={canEditMorning}
                                      day={day}
                                      isMorningPast={isMorningPast}
                                      isRoomInactive={isRoomInactive}
                                      morningItem={morningItem}
                                      morningRole={morningRole}
                                      morningTimeLabel={morningTimeLabel}
                                      onAddDutySlot={onAddDutySlot}
                                      onEditDuty={onEditDuty}
                                      room={room}
                                    />
                                  )}

                                  {/* Trường hợp 3: Chỉ xem Ca Chiều (rộng thoáng, toàn bộ màu xanh) */}
                                  {shiftFilter === 'AFTERNOON' && (
                                    <AfternoonOnlyCell
                                      afternoonItem={afternoonItem}
                                      afternoonRole={afternoonRole}
                                      afternoonTimeLabel={afternoonTimeLabel}
                                      canEditAfternoon={canEditAfternoon}
                                      day={day}
                                      isAfternoonPast={isAfternoonPast}
                                      isRoomInactive={isRoomInactive}
                                      onAddDutySlot={onAddDutySlot}
                                      onEditDuty={onEditDuty}
                                      room={room}
                                    />
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
