import { MetricCard } from '../../components/MetricCard';
import { ListOrdered, Clock, FileEdit, AlertTriangle } from 'lucide-react';

export function ResultStatCards({ currentRoom, groupedStats, items }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Thẻ 1 – TỔNG CHỜ NHẬP */}
      <MetricCard
        title="TỔNG CHỜ NHẬP"
        value={groupedStats.total}
        icon={ListOrdered}
        iconBg="bg-teal-50 text-[#0d9488]"
        valueColor="text-slate-900"
        subtitle={`Gồm ${items.length} dịch vụ đã làm`}
        dotColor="bg-teal-500"
        footerLabel="Phạm vi"
        footerValue={currentRoom ? currentRoom.code : '---'}
        footerValueColor="text-teal-700"
      />

      {/* Thẻ 2 – CHƯA NHẬP */}
      <MetricCard
        title="CHƯA NHẬP"
        value={groupedStats.pending}
        icon={Clock}
        iconBg="bg-blue-50 text-blue-600"
        valueColor="text-blue-700"
        subtitle="Ca mới chụp/siêu âm xong"
        dotColor="bg-blue-500"
        footerLabel="Tiến độ"
        footerValue={
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            Chờ xử lý
          </span>
        }
      />

      {/* Thẻ 3 – ĐANG LƯU NHÁP */}
      <MetricCard
        title="ĐANG LƯU NHÁP"
        value={groupedStats.draft}
        icon={FileEdit}
        iconBg="bg-slate-100 text-slate-700"
        valueColor="text-slate-800"
        subtitle="Đã có thông tin nhưng chưa nộp"
        dotColor="bg-slate-400"
        footerLabel="Tiến độ"
        footerValue={
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Đang soạn
          </span>
        }
      />

      {/* Thẻ 4 – QUÁ HẠN CHỜ */}
      <MetricCard
        title="QUÁ HẠN CHỜ"
        value={groupedStats.overdue}
        icon={AlertTriangle}
        iconBg="bg-rose-50 text-rose-600"
        valueColor="text-rose-700"
        subtitle="Ca chờ quá 30 phút"
        dotColor="bg-rose-500"
        footerLabel="Cảnh báo"
        footerValue={
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
            Cần làm gấp
          </span>
        }
      />
    </div>
  );
}
