import { Clock } from 'lucide-react';
import { formatDate, visitStatusLabel } from './recordData';

export function VisitTimeline({ handleSelectTimelineVisit, recordDetail, visitTimeline }) {
  return (
    <section
      aria-labelledby="visit-timeline-title"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs print:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 id="visit-timeline-title" className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#127e7a]" aria-hidden="true" />
          <span>Lịch sử các đợt khám ({visitTimeline.length})</span>
        </h3>
        <span className="text-xs text-slate-500">Chọn một đợt khám để xem hồ sơ của đợt đó</span>
      </div>

      <ul className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
        {visitTimeline.map((item) => {
          const isCurrent = item.visitId === recordDetail.visitId;
          const hasRecord = Boolean(item.medicalRecordId);
          const diagnosis = item.diagnosisName
            ? `${item.diagnosisIcd ? `${item.diagnosisIcd} ` : ''}${item.diagnosisName}`
            : '—';
          return (
            <li key={item.visitId}>
              <button
                type="button"
                onClick={() => handleSelectTimelineVisit(item.visitId)}
                disabled={!hasRecord || isCurrent}
                aria-current={isCurrent ? 'page' : undefined}
                className={`w-full grid grid-cols-[6.5rem_minmax(0,11rem)_minmax(0,1fr)_minmax(0,2fr)_9rem] items-center gap-3 px-4 py-2.5 text-left text-xs border-l-[3px] transition-colors ${
                  isCurrent
                    ? 'bg-teal-50/70 border-l-[#127e7a]'
                    : hasRecord
                    ? 'border-l-transparent hover:bg-slate-50 cursor-pointer'
                    : 'border-l-transparent cursor-default'
                }`}
              >
                <span className={`font-bold tabular-nums ${isCurrent ? 'text-[#127e7a]' : 'text-slate-800'}`}>
                  {formatDate(item.visitDate)}
                </span>
                <span className="font-mono text-slate-700 truncate">{item.visitCode}</span>
                <span className="text-slate-600 truncate">{item.roomName || '—'}</span>
                <span className="text-slate-600 truncate" title={diagnosis}>{diagnosis}</span>
                <span className="text-right text-slate-700">
                  {visitStatusLabel(item.visitStatus)}
                  {isCurrent && <span className="block text-[#127e7a] font-semibold">Đang xem</span>}
                  {!hasRecord && <span className="block text-slate-500">Chưa có hồ sơ</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
