import { Info, Stethoscope } from 'lucide-react';
import { describeApiError } from '../../utils/describeApiError';
import { formatPrice } from '../services/serviceData';

export function RoomServicePicker({ assignedServices, currentGroupObj, deptServicesError, deptServicesLoading, effectiveServiceGroupId, formData }) {
  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200/90 space-y-3">
      {!formData.type ? (
        <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200 flex items-center justify-center gap-2">
          <Info className="w-4 h-4 text-slate-400 shrink-0" />
          <span>
            Vui lòng chọn <strong>Loại phòng</strong> ở trên để nạp danh mục dịch vụ tiếp nhận.
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-teal-50 text-[#0d9488] flex items-center justify-center font-bold">
                <Stethoscope className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-slate-800 text-xs">
                {formData.type === 'EXAMINATION'
                  ? `Dịch vụ khám bệnh tiếp nhận (${assignedServices.length})`
                  : `Dịch vụ kỹ thuật phòng thực hiện (${assignedServices.length})`}
              </span>
              {formData.type === 'PARACLINICAL' && currentGroupObj && (
                <span className="text-[10.5px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100">
                  Nhóm: {currentGroupObj.name}
                </span>
              )}
            </div>
            <span className="text-[10.5px] text-slate-400">Đơn vị: VNĐ</span>
          </div>

          {formData.type === 'PARACLINICAL' && (
            <div className="p-2.5 px-3 text-[11.5px] text-teal-900 bg-teal-50/70 rounded-xl border border-teal-100 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                Danh mục dịch vụ kỹ thuật được đồng bộ tự động theo <strong>Nhóm dịch vụ kỹ thuật</strong> của phòng. Để thêm mới hoặc ngừng cung cấp một dịch vụ kỹ thuật, vui lòng điều chỉnh tại <strong>Danh mục dịch vụ y tế</strong>.
              </div>
            </div>
          )}

          {formData.type === 'PARACLINICAL' && !effectiveServiceGroupId ? (
            <div className="p-4 text-center text-xs text-amber-800 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-center gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Vui lòng chọn <strong>Nhóm dịch vụ kỹ thuật</strong> ở trên để nạp danh mục dịch vụ phòng sẽ tiếp nhận thực hiện.
              </span>
            </div>
          ) : deptServicesLoading ? (
            <div className="p-6 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
              <span>Đang tải danh mục dịch vụ từ máy chủ...</span>
            </div>
          ) : deptServicesError ? (
            <div className="p-4 text-center text-rose-500 text-xs">
              {describeApiError(deptServicesError, 'Lỗi tải danh mục dịch vụ')}
            </div>
          ) : (
            /* Bảng danh sách dịch vụ kỹ thuật phòng thực hiện */
            <div className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-[#f6f8f9] text-[10.5px] font-bold text-[#1b2533] border-b border-slate-200/80">
                    <th className="px-3 py-2.5">Mã DV</th>
                    <th className="px-3 py-2.5">Tên dịch vụ y tế</th>
                    <th className="px-3 py-2.5 text-right">Viện phí</th>
                    <th className="px-3 py-2.5 text-right">BHYT chi trả</th>
                    <th className="px-3 py-2.5 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignedServices.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-6 text-center text-slate-400 italic">
                        {formData.type === 'EXAMINATION'
                          ? 'Chưa có dịch vụ khám bệnh nào.'
                          : 'Không tìm thấy dịch vụ kỹ thuật nào thuộc nhóm này trong danh mục y tế.'}
                      </td>
                    </tr>
                  ) : (
                    assignedServices.map((service) => (
                      <tr key={service.code || service.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-3 py-2.5 font-mono font-semibold text-teal-800 whitespace-nowrap">
                          {service.code}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-slate-800">
                          <div>{service.name || service.tenchidinh}</div>
                          {service.estimatedMinutes && (
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Thời gian chuẩn: ~{service.estimatedMinutes} phút
                            </div>
                          )}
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
                        <td className="px-3 py-2.5 text-center whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Hoạt động
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
