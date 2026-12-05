import { ROLE_MAP, STATUS_LABELS, formatDate, formatTime } from './accountData';
import { Pencil } from 'lucide-react';

// Các khối giao diện nhỏ của màn chi tiết tài khoản.
export function RoleBadge({ role }) {
  const meta = ROLE_MAP[role];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${meta?.color || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {meta?.label || role}
    </span>
  );
}

export function StatusBadge({ status }) {
  const locked = status === 'LOCKED';
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold ${locked ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function SectionCard({ icon: Icon, title, action, children }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="flex items-center gap-2.5 text-base! leading-6! font-bold! text-[#1b2533]">
          <Icon className="w-5 h-5 text-[#127e7a]" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function HistoryPager({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 0}
        className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Mới hơn
      </button>
      <span>Trang {page + 1}/{totalPages}</span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page + 1 >= totalPages}
        className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Cũ hơn
      </button>
    </div>
  );
}

export function EditButton({ onClick, label = 'Sửa', disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
    >
      <Pencil className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

export function InfoList({ rows }) {
  return (
    <dl className="divide-y divide-slate-100 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[150px_minmax(0,1fr)] gap-4 py-2.5">
          <dt className="text-slate-500">{label}</dt>
          <dd className="text-slate-800 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HeaderStat({ icon: Icon, label, iso, empty, note }) {
  return (
    <div className="flex items-start gap-3 px-6">
      <Icon className="w-6 h-6 text-[#127e7a] mt-1 shrink-0" />
      <div className="text-sm">
        <div className="text-xs text-slate-500">{label}</div>
        {iso ? (
          <>
            <div className="font-semibold text-slate-800 mt-0.5">{formatDate(iso)}</div>
            <div className="text-xs text-slate-500">{formatTime(iso)}</div>
            {note && <div className="text-xs text-slate-500">{note}</div>}
          </>
        ) : (
          <div className="font-semibold text-slate-400 mt-0.5">{empty}</div>
        )}
      </div>
    </div>
  );
}
