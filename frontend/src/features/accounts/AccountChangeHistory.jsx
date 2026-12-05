import { ROLE_MAP, STATUS_LABELS, GENDER_LABELS, CHANGE_ACTION_LABELS, CHANGE_FIELD_LABELS, actorName, formatDate, formatTime, formatPhone } from './accountData';

// UC-6: lịch sử thay đổi của tài khoản (giá trị cũ → mới).
function parseValues(json) {
  if (!json) return {};
  try {
    const value = JSON.parse(json);
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

// Hiển thị giá trị đã ghi lại giống cách màn hình chi tiết hiển thị.
function displayValue(field, value) {
  if (value === null || value === undefined || value === '') return '—';
  if (field === 'role') return ROLE_MAP[value]?.label || value;
  if (field === 'gender') return GENDER_LABELS[value] || value;
  if (field === 'status') return STATUS_LABELS[value] || value;
  if (field === 'dateOfBirth') return formatDate(value);
  if (field === 'phoneNumber') return formatPhone(String(value));
  return String(value);
}

export function ChangeHistoryList({ entries, accountNames }) {
  return (
    <ul className="divide-y divide-slate-100 text-sm">
      {entries.map((entry) => {
        const oldValues = parseValues(entry.oldValue);
        const newValues = parseValues(entry.newValue);
        const fields = entry.changedFields?.length ? entry.changedFields : Object.keys(newValues);
        return (
          <li key={entry.id} className="py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-slate-800">{CHANGE_ACTION_LABELS[entry.action] || entry.action}</span>
              <span className="text-xs text-slate-500">{formatDate(entry.occurredAt)} {formatTime(entry.occurredAt)}</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">Người thực hiện: {actorName(accountNames, entry.actorAccountId)}</p>
            {fields.length > 0 && entry.action !== 'CREATE' && (
              <dl className="mt-1.5 space-y-1 text-xs">
                {fields.map((field) => (
                  <div key={field} className="grid grid-cols-[120px_minmax(0,1fr)] gap-2">
                    <dt className="text-slate-500">{CHANGE_FIELD_LABELS[field] || field}</dt>
                    <dd className="text-slate-700 break-words">
                      <span className="text-slate-400 line-through">{displayValue(field, oldValues[field])}</span>
                      {' → '}
                      <span className="font-medium">{displayValue(field, newValues[field])}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        );
      })}
    </ul>
  );
}
