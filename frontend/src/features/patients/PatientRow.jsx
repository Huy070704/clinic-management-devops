import { VISIT_STATUS_LABELS } from '../visits/visitData';
import { CalendarPlus, Eye, Pencil } from 'lucide-react';

export function PatientRow({ code, dob, gender, name, openEditPatient, openPatientDetail, openRegisterVisit, patient, phone }) {
  return (
    <tr
        key={patient.id}
        onClick={() => openPatientDetail(patient)}
        title="Xem hồ sơ bệnh nhân"
        className="cursor-pointer transition hover:bg-teal-50/40"
    >
        <td className="px-5 py-4 text-sm font-semibold font-mono text-teal-700">{code}</td>
        <td className="px-5 py-4 text-sm font-semibold text-slate-800">
            <button
                type="button"
                onClick={(event) => {
                    event.stopPropagation();
                    openPatientDetail(patient);
                }}
                className="text-left hover:text-teal-700 hover:underline"
            >
                {name}
            </button>
        </td>
        <td className="px-5 py-4 text-sm text-slate-600">
            {dob ? new Date(`${dob}T00:00:00`).toLocaleDateString('vi-VN') : '—'}
        </td>
        <td className="px-5 py-4 text-sm text-slate-600">{gender}</td>
        <td className="px-5 py-4 text-sm font-mono text-slate-600">{patient.cccdSo || patient.hochieuSo || '—'}</td>
        <td className="px-5 py-4 text-sm text-slate-600">{phone}</td>
        <td className="px-5 py-4 text-sm text-slate-600">
            {patient.lastVisitAt ? new Date(patient.lastVisitAt).toLocaleDateString('vi-VN') : '—'}
        </td>
        <td className="px-5 py-4 text-sm text-slate-600">
            {patient.activeVisit ? (
                <span className="inline-flex flex-col">
                    <span className="font-semibold text-amber-700">
                        {VISIT_STATUS_LABELS[patient.activeVisit.status] ?? patient.activeVisit.status}
                    </span>
                    <span className="text-xs text-slate-500">
                        {patient.activeVisit.registrationCode} · {patient.activeVisit.roomName}
                    </span>
                </span>
            ) : '—'}
        </td>
        <td className="px-5 py-4">
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={(event) => {
                        event.stopPropagation();
                        openRegisterVisit(patient);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F9D9A] px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-teal-700"
                    title="Đăng ký khám cho bệnh nhân"
                >
                    <CalendarPlus size={14} />
                    Đăng ký khám
                </button>
                <button
                    type="button"
                    title="Xem hồ sơ"
                    onClick={(event) => {
                        event.stopPropagation();
                        openPatientDetail(patient);
                    }}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                    <Eye size={15} />
                </button>
                <button
                    type="button"
                    title="Chỉnh sửa hồ sơ"
                    onClick={(event) => {
                        event.stopPropagation();
                        void openEditPatient(patient);
                    }}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                >
                    <Pencil size={15} />
                </button>
            </div>
        </td>
    </tr>
  );
}
