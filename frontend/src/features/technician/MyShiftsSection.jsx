import { CalendarDays, ArrowRight, Clock, Building2 } from 'lucide-react';

// so ngay hien o lich truc sap toi (tinh ca hom nay)
const SCHEDULE_DAYS = 4;

export function MyShiftsSection({ navigate, schedule, scheduleDays, scheduleError }) {
  return (
    <section aria-labelledby="my-shifts-title" className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#0d9488] flex items-center justify-center font-bold">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h2 id="my-shifts-title" className="text-sm font-extrabold text-slate-900">Lịch trực cá nhân sắp tới</h2>
            <p className="text-[11px] text-slate-500">Ca trực của bạn trong {SCHEDULE_DAYS} ngày tới (do Quản trị viên phân công)</p>
          </div>
        </div>
        <button type="button" onClick={() => navigate('/technician/schedules')} className="inline-flex items-center gap-1 text-xs font-bold text-[#0d9488] hover:text-[#0f766e] transition-colors cursor-pointer group">
          <span>Xem toàn bộ lịch trực</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {scheduleError ? (
        <p className="text-xs text-rose-600">{scheduleError}</p>
      ) : !schedule ? (
        <p className="text-xs text-slate-500">Đang tải lịch trực…</p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {scheduleDays.map((day) => {
            const isCurrent = day.status === 'CURRENT';
            const isOff = day.status === 'OFF';
            return (
              <li
                key={day.key}
                className={`p-3.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-teal-50/60 border-teal-200/90 shadow-2xs ring-1 ring-teal-500/20'
                    : isOff
                      ? 'bg-slate-50/60 border-slate-200 text-slate-400'
                      : 'bg-white border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold ${isCurrent ? 'text-teal-900' : 'text-slate-800'}`}>{day.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                      isCurrent
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : isOff
                          ? 'bg-slate-200/70 text-slate-600'
                          : 'bg-teal-50 text-teal-700 border border-teal-200'
                    }`}
                  >
                    {day.statusLabel}
                  </span>
                </div>
                {isOff ? (
                  <p className="text-sm font-extrabold text-slate-400">Không có ca trực</p>
                ) : (
                  <div className="space-y-2.5">
                    {day.shifts.map((shift) => (
                      <div key={shift.key} className="space-y-1">
                        <div className="text-sm font-extrabold text-slate-900">{shift.name}</div>
                        {shift.time && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{shift.time}</span>
                          </div>
                        )}
                        <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          <span>{shift.room}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
