import { MetricCard } from '../../components/MetricCard';
import { ListOrdered, Clock, AlertTriangle, SkipForward } from 'lucide-react';

export function QueueStatCards({ currentRoom, kpiStats, setActiveTab, setSkippedPage }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        title="Tổng bệnh nhân"
        value={kpiStats.totalPatients}
        icon={ListOrdered}
        iconBg="bg-teal-50 text-[#0d9488]"
        valueColor="text-slate-900"
        subtitle={`Gồm ${kpiStats.totalServices} dịch vụ tại ${currentRoom?.code || ''}`}
        dotColor="bg-teal-500"
        footerLabel="Tổng dịch vụ"
        footerValue={`${kpiStats.totalServices} dịch vụ`}
        footerValueColor="text-teal-700"
      />

      <MetricCard
        title="Hàng đợi vào phòng"
        value={kpiStats.activeQueueCount}
        icon={Clock}
        iconBg="bg-sky-50 text-sky-700"
        valueColor="text-sky-800"
        subtitle="Bệnh nhân đã có STT đang chờ gọi"
        dotColor="bg-sky-500"
        footerLabel="Chờ tiếp nhận"
        footerValue={`${kpiStats.unconfirmed} ca chưa đến`}
        footerValueColor={kpiStats.unconfirmed > 0 ? 'text-amber-700 font-bold' : 'text-slate-600'}
      />

      <MetricCard
        title="Ưu tiên"
        value={kpiStats.priority}
        icon={AlertTriangle}
        iconBg="bg-amber-50 text-amber-700"
        valueColor="text-amber-800"
        subtitle="Người cao tuổi, trẻ nhỏ, kiểm tra khẩn"
        dotColor="bg-amber-500"
        footerLabel="Mức ưu tiên"
        footerValue="Xử lý trước"
        footerValueColor="text-amber-700"
      />

      <div
        onClick={() => {
          setActiveTab('skipped');
          setSkippedPage(1);
        }}
        className="cursor-pointer"
      >
        <MetricCard
          title="Đã bỏ qua"
          value={kpiStats.skipped}
          icon={SkipForward}
          iconBg="bg-slate-100 text-slate-700"
          valueColor="text-slate-800"
          subtitle="Bệnh nhân tạm thời bỏ qua do vắng mặt"
          dotColor="bg-slate-400"
          footerLabel="Trạng thái"
          footerValue="Vắng mặt"
          footerValueColor="text-slate-600"
        />
      </div>
    </div>
  );
}
