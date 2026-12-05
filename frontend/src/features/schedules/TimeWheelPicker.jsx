import { useRef, useEffect } from 'react';

const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

/**
 * Cột con lăn (WheelColumn) hiển thị đúng 3 giá trị theo chiều dọc:
 * - Trên: 1 giá trị trước đó (prevVal) - mờ hơn, click để lùi
 * - Giữa: 1 giá trị hiện tại (currVal) - giá trị đang chọn, nổi bật trên thanh highlight
 * - Dưới: 1 giá trị tiếp theo (nextVal) - mờ hơn, click để tiến
 * Hỗ trợ lăn chuột (mouse wheel), vuốt cảm ứng và phím mũi tên Lên/Xuống.
 */
function WheelColumn({ items, value, onChange, theme = 'amber' }) {
  const len = items.length;
  const currentIndex = items.indexOf(value) !== -1 ? items.indexOf(value) : 0;
  const prevIndex = (currentIndex - 1 + len) % len;
  const nextIndex = (currentIndex + 1) % len;

  const prevVal = items[prevIndex];
  const currVal = items[currentIndex];
  const nextVal = items[nextIndex];

  const columnRef = useRef(null);
  const lastWheelRef = useRef(0);
  const touchStartYRef = useRef(null);

  // Lắng nghe sự kiện lăn chuột (wheel) non-passive để ngăn cuộn trang modal
  useEffect(() => {
    const el = columnRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();

      const now = Date.now();
      // Throttle 75ms để con lăn mượt mà, không bị nhảy loạn xạ
      if (now - lastWheelRef.current < 75) {
        return;
      }
      lastWheelRef.current = now;

      // Giữ Shift để cuộn nhanh 5 đơn vị
      const step = e.shiftKey ? 5 : 1;
      if (e.deltaY < 0) {
        // Cuộn lên -> lùi giá trị
        onChange(items[(currentIndex - step + len) % len]);
      } else if (e.deltaY > 0) {
        // Cuộn xuống -> tiến giá trị
        onChange(items[(currentIndex + step) % len]);
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [items, currentIndex, len, onChange]);

  const handleTouchStart = (e) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e) => {
    if (touchStartYRef.current === null) return;
    const diffY = e.touches[0].clientY - touchStartYRef.current;
    if (Math.abs(diffY) > 20) {
      if (diffY > 0) {
        // Vuốt xuống -> lùi giá trị
        onChange(items[(currentIndex - 1 + len) % len]);
      } else {
        // Vuốt lên -> tiến giá trị
        onChange(items[(currentIndex + 1) % len]);
      }
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = () => {
    touchStartYRef.current = null;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(items[(currentIndex - 1 + len) % len]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(items[(currentIndex + 1) % len]);
    }
  };

  const textColor = theme === 'amber' ? 'text-amber-950' : 'text-teal-950';

  return (
    <div
      ref={columnRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="flex flex-col items-center w-16 sm:w-20 select-none z-10 focus:outline-none focus-visible:ring-1 focus-visible:ring-slate-300 rounded-lg cursor-ns-resize"
      title="Cuộn chuột hoặc nhấp để đổi giá trị (Shift để nhảy nhanh 5)"
    >
      {/* 1 giá trị ở TRÊN */}
      <button
        type="button"
        onClick={() => onChange(prevVal)}
        className="h-7 w-full flex items-center justify-center text-xs sm:text-sm font-medium text-slate-400 hover:text-slate-800 hover:bg-slate-100/80 rounded-md transition-all scale-90 opacity-60 hover:opacity-100 cursor-pointer"
        title={`Chọn ${prevVal}`}
      >
        {prevVal}
      </button>

      {/* 1 giá trị ở GIỮA (nổi bật, đang chọn) */}
      <div className={`h-10 w-full flex items-center justify-center text-lg sm:text-xl font-black tracking-wider ${textColor}`}>
        {currVal}
      </div>

      {/* 1 giá trị ở DƯỚI */}
      <button
        type="button"
        onClick={() => onChange(nextVal)}
        className="h-7 w-full flex items-center justify-center text-xs sm:text-sm font-medium text-slate-400 hover:text-slate-800 hover:bg-slate-100/80 rounded-md transition-all scale-90 opacity-60 hover:opacity-100 cursor-pointer"
        title={`Chọn ${nextVal}`}
      >
        {nextVal}
      </button>
    </div>
  );
}

/**
 * Bộ chọn thời gian dạng con lăn 3 giá trị (trên, giữa, dưới)
 */
export function TimeWheelPicker({
  value,
  onChange,
  hours,
  theme = 'amber',
}) {
  const parts = (value || '').split(':');
  const safeH = hours.includes(parts[0]) ? parts[0] : hours[0];
  const safeM = MINUTES.includes(parts[1]) ? parts[1] : '00';

  const borderColor = theme === 'amber' ? 'border-amber-200' : 'border-teal-200';
  const highlightBg = theme === 'amber'
    ? 'bg-amber-100/75 border-amber-300 text-amber-900'
    : 'bg-teal-100/75 border-teal-300 text-teal-900';
  const colonColor = theme === 'amber' ? 'text-amber-800' : 'text-teal-800';

  return (
    <div className={`relative flex items-center justify-center bg-white rounded-xl border ${borderColor} px-3 py-2 shadow-2xs transition-all overflow-hidden`}>
      {/* Thanh highlight hàng giữa (active row) */}
      <div
        className={`absolute inset-x-3 top-1/2 -translate-y-1/2 h-10 rounded-xl border shadow-2xs pointer-events-none transition-all ${highlightBg}`}
      />

      {/* Gradient mờ cylinder phía trên và dưới tạo chiều sâu con lăn */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-2 bg-gradient-to-b from-white/90 to-transparent z-20" />
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-2 bg-gradient-to-t from-white/90 to-transparent z-20" />

      {/* Cột con lăn Giờ (3 giá trị) */}
      <WheelColumn
        items={hours}
        value={safeH}
        onChange={(newH) => onChange(`${newH}:${safeM}`)}
        theme={theme}
      />

      {/* Dấu ':' ở giữa */}
      <div className="flex flex-col items-center justify-center w-6 select-none z-10">
        <div className="h-7" />
        <div className="h-10 flex items-center justify-center">
          <span className={`font-black text-lg sm:text-xl pb-0.5 ${colonColor}`}>:</span>
        </div>
        <div className="h-7" />
      </div>

      {/* Cột con lăn Phút (3 giá trị) */}
      <WheelColumn
        items={MINUTES}
        value={safeM}
        onChange={(newM) => onChange(`${safeH}:${newM}`)}
        theme={theme}
      />
    </div>
  );
}
