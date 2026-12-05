import { ROUTES } from '../../routes/routes';
import { ArrowLeft, Edit, Download } from 'lucide-react';
import { isExportable, EXPORT_MSG } from './recordData';
import { ClosedRecordPrintActions } from '../clinical/ClosedRecordPrint';

export function RecordDetailHeader({ accountId, followUpAppointment, isEditable, navigate, prescription, printApi, recordDetail, recordNumber, registeredAt, setExportModalOpen, storageNumber, unlockedAt, visitCode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 print:hidden">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(`${ROUTES.DOCTOR.MEDICAL_RECORDS}?patientId=${encodeURIComponent(recordDetail.patientId)}`)}
          className="flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
          title="Quay lại danh sách lượt khám"
          aria-label="Quay lại danh sách lượt khám"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Chi tiết Hồ sơ Bệnh án</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              {recordNumber || 'Chưa cấp số'}
            </span>
            {storageNumber && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                Lưu trữ: {storageNumber}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Lượt khám: <strong>{visitCode || '—'}</strong>
            {registeredAt && ` • ${new Date(registeredAt).toLocaleString('vi-VN')}`}
          </p>
          {/* BR-52-02, quyết định 11: lý do mở khóa chưa hiển thị cho đến khi luồng mở khóa được đặc tả (TBD). */}
          {unlockedAt && (
            <p className="text-xs font-semibold text-amber-700 mt-0.5">
              Hồ sơ đã được mở khóa lại lúc {new Date(unlockedAt).toLocaleString('vi-VN')}
            </p>
          )}
        </div>
      </div>

      {/* Các nút thao tác */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Nút Chỉnh sửa (AF-01: Chỉ khi lượt khám dở dang của chính bác sĩ) */}
        {isEditable && (
          <button
            type="button"
            onClick={() => navigate(`/doctor/clinical-examination/${recordDetail.visitId}`)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Chỉnh sửa ca khám hiện tại</span>
          </button>
        )}

        {/* UC-57, UC-60, UC-62 AF-01 (PO 23/11/2026): bác sĩ của lượt khám in lại khi hồ sơ đã đóng; lần in sau ghi "Bản sao". */}
        {isExportable(recordDetail.status) && accountId && recordDetail.doctorAccountId === accountId && (
          <ClosedRecordPrintActions
            visitId={recordDetail.visitId}
            prescriptionId={prescription?.status === 'ACCEPTED' ? prescription.prescriptionId : null}
            appointmentId={followUpAppointment?.appointmentId ?? null}
            appointmentScheduled={followUpAppointment?.status === 'SCHEDULED'}
            api={printApi}
          />
        )}

        {/* Nút Xuất hồ sơ bệnh án (UC-53): chỉ hồ sơ đã đóng (BR-53-02, MSG131) */}
        <button
          type="button"
          onClick={() => setExportModalOpen(true)}
          disabled={!isExportable(recordDetail.status)}
          title={isExportable(recordDetail.status) ? undefined : EXPORT_MSG.NOT_CLOSED}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#127e7a] hover:bg-[#0e6360] rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Xuất hồ sơ bệnh án</span>
        </button>
      </div>
    </div>
  );
}
