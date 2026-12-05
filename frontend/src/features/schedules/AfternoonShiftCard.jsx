import { Sunset } from 'lucide-react';
import { TimeWheelPicker } from './TimeWheelPicker';

const AFTERNOON_HOURS = ['12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];

export function AfternoonShiftCard({ afternoonEnd, afternoonStart, setAfternoonEnd, setAfternoonStart, setError }) {
  return (
    <div className="bg-[#f0f9f8] rounded-xl border border-teal-200 p-4 sm:p-4.5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teal-100 text-teal-700">
            <Sunset className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm sm:text-base text-teal-950">Ca Chiều</span>
        </div>
        {/* Hiển thị thời gian chính xác được chọn */}
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100/90 text-teal-900 border border-teal-300 shadow-2xs">
          Khung giờ: {afternoonStart} - {afternoonEnd}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-0.5">
        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-xs">
            Giờ bắt đầu <span className="text-rose-500">*</span>
          </label>
          <TimeWheelPicker
            value={afternoonStart}
            onChange={(val) => {
              setAfternoonStart(val);
              setError('');
            }}
            hours={AFTERNOON_HOURS}
            theme="teal"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-xs">
            Giờ kết thúc <span className="text-rose-500">*</span>
          </label>
          <TimeWheelPicker
            value={afternoonEnd}
            onChange={(val) => {
              setAfternoonEnd(val);
              setError('');
            }}
            hours={AFTERNOON_HOURS}
            theme="teal"
          />
        </div>
      </div>
    </div>
  );
}
