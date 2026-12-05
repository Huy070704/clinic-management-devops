import { Stethoscope, CheckCircle2 } from 'lucide-react';
import { SERVICE_TYPE_MAP, SERVICE_GROUP_LABELS, formatPrice } from '../services/serviceData';

export function RoomServicesTable({ roomServices }) {
  return (
    <div className="space-y-2 pt-1 border-t border-slate-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-teal-50 text-[#0d9488] flex items-center justify-center font-bold">
            <Stethoscope className="w-3.5 h-3.5" />
          </div>
          <h4 className="text-xs font-bold text-slate-800 tracking-tight">
            Danh mục dịch vụ y tế phục vụ tại phòng ({roomServices.length})
          </h4>
        </div>
        <span className="text-[10px] text-slate-400">Đơn vị: VNĐ</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#f6f8f9] text-[10.5px] font-bold text-[#1b2533] border-b border-slate-200/80">
              <th className="px-3 py-2.5">Mã DV</th>
              <th className="px-3 py-2.5">Tên dịch vụ</th>
              <th className="px-2 py-2.5">Phân loại</th>
              <th className="px-3 py-2.5 text-right">Viện phí</th>
              <th className="px-3 py-2.5 text-right">BHYT chi trả</th>
              <th className="px-2.5 py-2.5 text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roomServices.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-slate-400">
                  Chưa có dịch vụ nào liên kết với phòng khám này.
                </td>
              </tr>
            ) : (
              roomServices.map((service) => {
                const typeInfo = SERVICE_TYPE_MAP[service.type];
                return (
                  <tr key={service.code} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3 py-2.5 font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {service.code}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">
                      <div>{service.name}</div>
                      {service.estimatedMinutes && (
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Thời gian chuẩn: ~{service.estimatedMinutes} phút
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border ${typeInfo?.color}`}
                      >
                        {service.group ? SERVICE_GROUP_LABELS[service.group] : typeInfo?.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-slate-800 whitespace-nowrap">
                      {formatPrice(service.clinicPrice)} đ
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      {service.insurancePrice ? (
                        <span className="font-semibold text-emerald-700">
                          {formatPrice(service.insurancePrice)} đ
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Không hỗ trợ</span>
                      )}
                    </td>
                    <td className="px-2.5 py-2.5 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>Sẵn sàng</span>
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
