import { Trash2 } from 'lucide-react';
import { Button } from '../../components/Button';

export function DutyFormActions({ availableStaff, formData, isPast, onClose, onDelete, roomConflict, selectedStaff, staffConflict }) {
  return (
    <div className="pt-3 flex items-center justify-between gap-3 border-t border-slate-100">
      <div>
        {formData.id && !isPast && onDelete && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete({
                ...formData,
                id: formData.id,
                staffName: selectedStaff?.fullName || selectedStaff?.name || formData.staffName || 'nhân viên này',
              });
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 hover:border-rose-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Gỡ ca trực đã phân công"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Gỡ ca trực</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="px-4 text-xs font-semibold cursor-pointer"
        >
          Đóng
        </Button>
        {!isPast && (
          <Button
            type="submit"
            variant="mint"
            size="sm"
            disabled={Boolean(roomConflict || staffConflict || availableStaff.length === 0)}
            className="px-5 text-xs font-semibold shadow-sm shadow-teal-500/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {formData.id ? 'Cập nhật phân công' : 'Lưu phân công'}
          </Button>
        )}
      </div>
    </div>
  );
}
