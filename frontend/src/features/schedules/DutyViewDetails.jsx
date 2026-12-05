import { Sun, Sunset, Calendar, User, AlertCircle, DoorOpen } from 'lucide-react';
import { Button } from '../../components/Button';
import { formatDisplayDate } from './scheduleData';

export function DutyViewDetails({ displayRoomTitle, displayStaffName, displayStaffRole, formData, onClose, selectedRoom, shiftTimeDisplay }) {
  return (
    <div className="p-6 space-y-4">
      {/* Ca trực & Ngày trực */}
      <div className={`p-4 rounded-2xl border flex items-center justify-between ${
        formData.shift === 'MORNING'
          ? 'bg-amber-50/70 border-amber-200/90 text-amber-950'
          : 'bg-sky-50/70 border-sky-200/90 text-sky-950'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${
            formData.shift === 'MORNING'
              ? 'bg-amber-100 text-amber-700 shadow-2xs'
              : 'bg-sky-100 text-sky-700 shadow-2xs'
          }`}>
            {formData.shift === 'MORNING' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Sunset className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">
                {formData.shift === 'MORNING' ? 'Ca Sáng' : 'Ca Chiều'}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/90 border border-slate-200/80 text-slate-600">
                {shiftTimeDisplay}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1 font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Ngày trực: <strong className="text-slate-800">{formatDisplayDate(formData.workDate)}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Nhân viên phụ trách */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
          Nhân viên phụ trách ca
        </label>
        {displayStaffName ? (
          <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-teal-950">
                {displayStaffName}
              </div>
              <div className="text-xs font-medium text-teal-700 mt-0.5">
                {displayStaffRole === 'Bác sĩ'
                  ? 'Bác sĩ phụ trách phòng khám'
                  : displayStaffRole === 'Kỹ thuật viên'
                    ? 'Kỹ thuật viên phụ trách cận lâm sàng'
                    : 'Nhân viên phụ trách ca trực'}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 italic flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Ca trực này hiện chưa có nhân viên được phân công</span>
          </div>
        )}
      </div>

      {/* Phòng làm việc */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
          Phòng làm việc
        </label>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-sm font-semibold text-slate-800">
          <DoorOpen className="w-4 h-4 text-teal-600 shrink-0" />
          <span>
            {displayRoomTitle}
            {(selectedRoom?.departmentName || formData.departmentName) && (
              <span className="text-xs font-normal text-slate-500 ml-1.5">
                ({selectedRoom?.departmentName || formData.departmentName})
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Ghi chú */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
          Ghi chú ca trực
        </label>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 min-h-[42px] flex items-center">
          {formData.notes ? formData.notes : <span className="text-slate-400 italic">Không có ghi chú</span>}
        </div>
      </div>

      {/* Người phân công (Audit info) */}
      {formData.assignedByName && (
        <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
          <span>Người phân công: <strong className="text-slate-700">{formData.assignedByName}</strong></span>
        </div>
      )}

      {/* Footer readOnly */}
      <div className="pt-3 flex items-center justify-end border-t border-slate-100">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="px-5 text-xs font-semibold cursor-pointer"
        >
          Đóng
        </Button>
      </div>
    </div>
  );
}
