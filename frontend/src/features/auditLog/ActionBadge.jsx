import { AUDIT_ACTION_LABELS, AUDIT_ACTION_TONES } from './auditLogData';

export function ActionBadge({ action }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${AUDIT_ACTION_TONES[action] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
      {AUDIT_ACTION_LABELS[action] || action}
    </span>
  );
}
