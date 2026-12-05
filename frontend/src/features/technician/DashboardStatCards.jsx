import { MetricCard } from '../../components/MetricCard';
import { Clock, SkipForward, Microscope, CheckCircle2 } from 'lucide-react';

export function DashboardStatCards({ navigate, resultsToEnter, stats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <button type="button" onClick={() => navigate('/technician/queue')} className="text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0">
        <MetricCard
          title="Đang chờ thực hiện"
          value={String(stats.waiting)}
          icon={Clock}
          iconBg="bg-teal-50 text-[#0d9488]"
          valueColor="text-teal-900"
          subtitle="Bệnh nhân chờ tiếp nhận"
          dotColor="bg-teal-500"
          footerLabel="Mức ưu tiên"
          footerValue={`${stats.priority} bệnh nhân ưu tiên`}
          footerValueColor={stats.priority > 0 ? 'text-amber-700 font-bold' : 'text-slate-700'}
        />
      </button>

      <button type="button" onClick={() => navigate('/technician/queue', { state: { tab: 'skipped' } })} className="text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0">
        <MetricCard
          title="Đang bỏ qua"
          value={String(stats.skipped)}
          icon={SkipForward}
          iconBg="bg-amber-50 text-amber-700"
          valueColor="text-amber-900"
          subtitle="Vắng mặt khi gọi lượt"
          dotColor="bg-amber-500"
          footerLabel="Chờ gọi lại"
          footerValue={`${stats.skipped} bệnh nhân`}
          footerValueColor="text-slate-700"
        />
      </button>

      <button type="button" onClick={() => navigate('/technician/results')} className="text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0">
        <MetricCard
          title="Chờ nhập kết quả"
          value={String(resultsToEnter)}
          icon={Microscope}
          iconBg="bg-sky-50 text-sky-700"
          valueColor="text-sky-900"
          subtitle={
            resultsToEnter === 0
              ? 'Chưa có kết quả chờ nhập'
              : `Chưa nhập ${stats.pendingResult} • Bản nháp ${stats.draft}`
          }
          dotColor="bg-sky-500"
          footerLabel="Cần xử lý sớm"
          footerValue={`${stats.overdue} bệnh nhân >30 phút`}
          footerValueColor={stats.overdue > 0 ? 'text-rose-600 font-bold' : 'text-slate-700'}
        />
      </button>

      <button type="button" onClick={() => navigate('/technician/results')} className="text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0">
        <MetricCard
          title="Đã hoàn thành hôm nay"
          value={String(stats.completedToday)}
          icon={CheckCircle2}
          iconBg="bg-emerald-50 text-emerald-700"
          valueColor="text-emerald-900"
          subtitle="Kết quả đã gửi bác sĩ"
          dotColor="bg-emerald-500"
        />
      </button>
    </div>
  );
}
