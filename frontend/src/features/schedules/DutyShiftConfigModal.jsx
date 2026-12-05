import { useState } from 'react';
import { X, Clock, RotateCcw, ShieldAlert, Check } from 'lucide-react';
import { Button } from '../../components/Button';
import { AfternoonShiftCard } from './AfternoonShiftCard';
import { MorningShiftCard } from './MorningShiftCard';









function DutyShiftConfigModalContent({
  onClose,
  weekStartDate,
  weekEndDate,
  initialConfig,
  onSave,
}) {
  const [morningStart, setMorningStart] = useState(initialConfig?.morningStartTime || '08:00');
  const [morningEnd, setMorningEnd] = useState(initialConfig?.morningEndTime || '11:30');
  const [afternoonStart, setAfternoonStart] = useState(initialConfig?.afternoonStartTime || '13:00');
  const [afternoonEnd, setAfternoonEnd] = useState(initialConfig?.afternoonEndTime || '17:30');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleResetDefault = () => {
    setMorningStart('08:00');
    setMorningEnd('11:30');
    setAfternoonStart('13:00');
    setAfternoonEnd('17:30');
    setError('');
  };

  const validate = () => {
    // Validate Ca sáng: 00:00 - 11:59
    if (!morningStart || !morningEnd) {
      return 'Vui lòng nhập đầy đủ giờ bắt đầu và giờ kết thúc cho Ca Sáng';
    }
    if (morningStart < '00:00' || morningStart > '11:59') {
      return 'Giờ bắt đầu ca sáng phải nằm trong khoảng từ 00:00 đến 11:59';
    }
    if (morningEnd < '00:00' || morningEnd > '11:59') {
      return 'Giờ kết thúc ca sáng phải nằm trong khoảng từ 00:00 đến 11:59';
    }
    if (morningStart >= morningEnd) {
      return 'Giờ bắt đầu ca sáng phải trước giờ kết thúc ca sáng';
    }

    // Validate Ca chiều: 12:00 - 23:59
    if (!afternoonStart || !afternoonEnd) {
      return 'Vui lòng nhập đầy đủ giờ bắt đầu và giờ kết thúc cho Ca Chiều';
    }
    if (afternoonStart < '12:00' || afternoonStart > '23:59') {
      return 'Giờ bắt đầu ca chiều phải nằm trong khoảng từ 12:00 đến 23:59';
    }
    if (afternoonEnd < '12:00' || afternoonEnd > '23:59') {
      return 'Giờ kết thúc ca chiều phải nằm trong khoảng từ 12:00 đến 23:59';
    }
    if (afternoonStart >= afternoonEnd) {
      return 'Giờ bắt đầu ca chiều phải trước giờ kết thúc ca chiều';
    }

    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSave({
        startDate: weekStartDate,
        morningStartTime: morningStart,
        morningEndTime: morningEnd,
        afternoonStartTime: afternoonStart,
        afternoonEndTime: afternoonEnd,
      });
      onClose();
    } catch (err) {
      setError(err?.message || 'Không thể lưu cấu hình khung giờ ca trực');
    } finally {
      setSaving(false);
    }
  };

  // Format ngày hiển thị tiêu đề
  const formatRangeDisplay = () => {
    if (!weekStartDate || !weekEndDate) return '';
    const [, m1, d1] = weekStartDate.split('-');
    const [, m2, d2] = weekEndDate.split('-');
    return `${d1}/${m1} - ${d2}/${m2}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 w-full max-w-4xl lg:max-w-5xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 shadow-2xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Chỉnh sửa ca trực
              </h2>
              <p className="text-xs text-slate-500">
                Áp dụng cho toàn bộ ca trực của tuần {formatRangeDisplay()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-[13px]">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Hai ca trực: Ca Sáng & Ca Chiều đặt song song 2 cột ngang */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Cấu hình Ca Sáng (00:00 - 11:59) */}
            <MorningShiftCard
              morningEnd={morningEnd}
              morningStart={morningStart}
              setError={setError}
              setMorningEnd={setMorningEnd}
              setMorningStart={setMorningStart}
            />

            {/* Cấu hình Ca Chiều (12:00 - 23:59) */}
            <AfternoonShiftCard
              afternoonEnd={afternoonEnd}
              afternoonStart={afternoonStart}
              setAfternoonEnd={setAfternoonEnd}
              setAfternoonStart={setAfternoonStart}
              setError={setError}
            />
          </div>

          {/* Lưu ý quy định khóa ca trực */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 space-y-1.5 text-xs sm:text-[12.5px] leading-relaxed">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-teal-600" />
              <span>Quy định tự động khóa chỉnh sửa ca trực:</span>
            </div>
            <p>
              • <strong>Ca sáng:</strong> Chỉ cho phép phân công / chỉnh sửa trong khung giờ từ 00:00 đến 11:59 cùng ngày (trước khi ca trực kết thúc).
            </p>
            <p>
              • <strong>Ca chiều:</strong> Chỉ cho phép phân công / chỉnh sửa trước khi ca trực kết thúc (trong khung giờ từ 12:00 đến 23:59 cùng ngày).
            </p>
            <p>
              • Khi đã quá khung giờ của ca trực theo giờ Việt Nam (<strong>Asia/Ho_Chi_Minh</strong>), hệ thống sẽ tự động khóa toàn bộ thao tác thêm, sửa, xóa phân công ca trực đó.
            </p>
          </div>

          {/* Footer Modal */}
          <div className="pt-3 flex items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium transition-colors cursor-pointer text-xs sm:text-sm"
              title="Đặt lại khung giờ mặc định (Sáng: 08:00 - 11:30 & Chiều: 13:00 - 17:30)"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Mặc định</span>
            </button>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="px-5 py-2 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="mint"
                size="sm"
                disabled={saving}
                className="px-5 py-2 text-xs sm:text-sm font-semibold shadow-sm cursor-pointer inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DutyShiftConfigModal(props) {
  if (!props.isOpen) return null;
  return (
    <DutyShiftConfigModalContent
      key={`${props.weekStartDate || ''}-${props.initialConfig?.morningStartTime || ''}-${props.initialConfig?.morningEndTime || ''}`}
      {...props}
    />
  );
}

export default DutyShiftConfigModal;
