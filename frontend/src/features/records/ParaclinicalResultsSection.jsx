import { Activity, ImageIcon, ExternalLink } from 'lucide-react';
import { ORDERED_SERVICE_STATUS_LABELS } from '../visits/visitData';

export function ParaclinicalResultsSection({ handleOpenResultImage, openingFileId, paraclinicalOrders }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <Activity className="w-4 h-4 text-indigo-600" />
          <span>Chỉ định & Kết quả Cận lâm sàng</span>
        </h3>
        <span className="text-xs text-slate-400">
          {paraclinicalOrders.reduce((acc, o) => acc + (o.services?.length || 0), 0)} dịch vụ
        </span>
      </div>

      {paraclinicalOrders && paraclinicalOrders.length > 0 ? (
        <div className="space-y-4">
          {paraclinicalOrders.map((order) => (
            <div key={order.orderId} className="border border-slate-200/80 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-2 border-b border-slate-200/80 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 font-mono">Phiếu: {order.orderCode}</span>
                <span className="text-slate-500">
                  {order.orderedAt ? new Date(order.orderedAt).toLocaleString('vi-VN') : ''}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {order.services?.map((svc) => (
                  <div key={svc.orderDetailId} className="p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-sm">{svc.serviceName}</span>
                        <span className="text-[11px] font-mono text-slate-500">({svc.orderCode})</span>
                        {svc.roomName && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                            {svc.roomName}
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          svc.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {ORDERED_SERVICE_STATUS_LABELS[svc.status] ?? '—'}
                      </span>
                    </div>

                    {/* Kết quả Xét nghiệm (Lab Results) */}
                    {svc.labResult && svc.labResult.items && svc.labResult.items.length > 0 && (
                      <div className="bg-slate-50/80 rounded-xl border border-slate-200/80 overflow-hidden">
                        <div className="px-3 py-1.5 bg-slate-100/80 font-bold text-slate-700 border-b border-slate-200/80">
                          Bảng chỉ số xét nghiệm:
                        </div>
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-slate-200/60 text-slate-500 text-[11px]">
                              <th className="py-2 px-3">Tên chỉ số</th>
                              <th className="py-2 px-3">Kết quả</th>
                              <th className="py-2 px-3">Khoảng tham chiếu</th>
                              <th className="py-2 px-3">Đơn vị</th>
                              <th className="py-2 px-3">Đánh giá</th>
                            </tr>
                          </thead>
                          <tbody>
                            {svc.labResult.items.map((it, idx) => (
                              <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                                <td className="py-1.5 px-3 font-medium text-slate-800">{it.testIndexName}</td>
                                <td className="py-1.5 px-3 font-mono font-bold text-slate-900">{it.testValue}</td>
                                <td className="py-1.5 px-3 text-slate-500 font-mono">{it.normalRange || '—'}</td>
                                <td className="py-1.5 px-3 text-slate-500">{it.unit || '—'}</td>
                                <td className="py-1.5 px-3">
                                  {it.abnormal ? (
                                    <span className="font-bold text-rose-600">Bất thường</span>
                                  ) : (
                                    <span className="text-emerald-700">Bình thường</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Kết quả Chẩn đoán hình ảnh (Imaging Results) */}
                    {svc.imagingResult && (
                      <div className="bg-slate-50/80 rounded-xl border border-slate-200/80 p-3 space-y-2">
                        {svc.imagingResult.description && (
                          <div>
                            <strong className="text-slate-700 block">Mô tả tổn thương/hình ảnh:</strong>
                            <p className="text-slate-800 mt-0.5">{svc.imagingResult.description}</p>
                          </div>
                        )}
                        {svc.imagingResult.conclusion && (
                          <div>
                            <strong className="text-slate-700 block">Kết luận CĐHA:</strong>
                            <p className="text-slate-900 font-bold mt-0.5">{svc.imagingResult.conclusion}</p>
                          </div>
                        )}

                        {/* Danh sách tệp đính kèm kết quả (I.3.3 / BR-42) */}
                        {svc.imagingResult.images && svc.imagingResult.images.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/60">
                            <span className="font-bold text-slate-700 block mb-1.5">Tệp hình ảnh kết quả:</span>
                            <div className="flex flex-wrap items-center gap-2">
                              {svc.imagingResult.images.map((img, index) => (
                                <button
                                  key={img.imageId}
                                  type="button"
                                  onClick={() => handleOpenResultImage(img, img.caption || `Hình ảnh ${index + 1}`)}
                                  disabled={openingFileId === img.imageId}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 hover:border-[#127e7a] hover:text-[#127e7a] rounded-lg text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                                >
                                  <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                                  <span className="truncate max-w-[150px]">
                                    {openingFileId === img.imageId ? 'Đang mở…' : img.caption || `Hình ảnh ${index + 1}`}
                                  </span>
                                  <ExternalLink className="w-3 h-3 text-slate-400" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic">Không có chỉ định cận lâm sàng trong đợt khám này.</p>
      )}
    </section>
  );
}
