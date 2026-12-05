export function InsuranceBadge({ type }) {
  const insured = type === 'BHYT';
  return (
    <span
      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
        insured ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-600 border border-slate-200'
      }`}
    >
      {insured ? 'BHYT' : 'Dịch vụ'}
    </span>
  );
}

export function PatientMeta({ item }) {
  return (
    <>
      <span className="font-mono text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
        {item.patientId}
      </span>
      {(item.age !== null && item.age !== undefined) || item.gender ? (
        <span className="text-[11px] text-slate-400 shrink-0">
          {[item.age !== null && item.age !== undefined ? `${item.age}t` : null, item.gender].filter(Boolean).join(' • ')}
        </span>
      ) : null}
      <InsuranceBadge type={item.insuranceType} />
    </>
  );
}

export function DoctorLine({ item }) {
  return (
    <div className="flex items-center justify-between text-[11px] text-slate-500 gap-2 pt-0.5">
      <span className="truncate">
        <strong className="text-slate-600 font-semibold">BS:</strong> {item.doctorName || '—'}
        {item.doctorRoom ? ` (${item.doctorRoom})` : ''}
      </span>
      {item.clinicalDiagnosis && (
        <span className="text-slate-400 italic truncate max-w-[45%] text-right hidden sm:inline-block" title={item.clinicalDiagnosis}>
          CĐ: {item.clinicalDiagnosis}
        </span>
      )}
    </div>
  );
}
