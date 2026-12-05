export function MriScreeningSection({ mriSelected, screening, setAnswer, shownScreeningErrors }) {
  return (
    <section aria-labelledby="mri-screening-title" className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
        <div>
            <h3 id="mri-screening-title" className="text-sm font-bold text-slate-800">Sàng lọc trước chụp MRI</h3>
            <p className="text-xs text-slate-500">Bác sĩ ghi khi chỉ định; in trên phiếu kết quả MRI.</p>
        </div>
        {mriSelected.map((service) => {
            const answer = screening[service.id] ?? {};
            const metalError = shownScreeningErrors[service.id];
            const errorId = `mri-metal-${service.id}-error`;
            return (
                <div key={service.id} className="space-y-2 rounded-lg border border-amber-100 bg-white p-3">
                    <p className="text-xs font-semibold text-slate-700">{service.name}</p>
                    <fieldset aria-describedby={metalError ? errorId : undefined}>
                        <legend className="text-xs font-semibold text-slate-700">
                            Dị vật kim loại trong cơ thể<span className="ml-0.5 text-rose-500">*</span>
                        </legend>
                        <div className="mt-1 flex gap-4 text-sm">
                            {[['Có', true], ['Không', false]].map(([label, value]) => (
                                <label key={label} className="inline-flex items-center gap-1.5">
                                    <input
                                        type="radio"
                                        name={`mri-metal-${service.id}`}
                                        checked={answer.hasMetalImplant === value}
                                        onChange={() => setAnswer(service.id, 'hasMetalImplant', value)}
                                        aria-invalid={metalError ? 'true' : undefined}
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>
                        {metalError && <p id={errorId} className="mt-1 text-xs font-medium text-rose-600">{metalError}</p>}
                    </fieldset>
                    <label className="block text-xs font-semibold text-slate-700">
                        Kết quả XN, CĐHA đã có
                        <textarea
                            rows={2}
                            value={answer.priorResults ?? ''}
                            onChange={(event) => setAnswer(service.id, 'priorResults', event.target.value)}
                            placeholder="Ví dụ: X-quang cột sống cổ: thoái hóa C4–C6"
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
                        />
                    </label>
                </div>
            );
        })}
    </section>
  );
}
