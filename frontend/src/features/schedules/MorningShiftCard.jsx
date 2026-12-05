import { Sun } from 'lucide-react';
import { TimeWheelPicker } from './TimeWheelPicker';

const MORNING_HOURS = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'];

export function MorningShiftCard({ morningEnd, morningStart, setError, setMorningEnd, setMorningStart }) {
  return (
    <div className="bg-[#fffdf5] rounded-xl border border-amber-200 p-4 sm:p-4.5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
            <Sun className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm sm:text-base text-amber-950">Ca Sáng</span>
        </div>
        {/* Hiển thị thời gian chính xác được chọn */}
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100/90 text-amber-900 border border-amber-300 shadow-2xs">
          Khung giờ: {morningStart} - {morningEnd}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-0.5">
        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-xs">
            Giờ bắt đầu <span className="text-rose-500">*</span>
          </label>
          <TimeWheelPicker
            value={morningStart}
            onChange={(val) => {
              setMorningStart(val);
              setError('');
            }}
            hours={MORNING_HOURS}
            theme="amber"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-xs">
            Giờ kết thúc <span className="text-rose-500">*</span>
          </label>
          <TimeWheelPicker
            value={morningEnd}
            onChange={(val) => {
              setMorningEnd(val);
              setError('');
            }}
            hours={MORNING_HOURS}
            theme="amber"
          />
        </div>
      </div>
    </div>
  );
}
