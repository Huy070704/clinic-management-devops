import { INLINE_LABEL_CLASS } from '../../components/FormFields';

/** A required radio group laid out like an inline field: label on the left, options in one row. */
export function RadioRow({ name, label, options, value, onChange, error, disabled = false, hint }) {
  return (
    <fieldset disabled={disabled} className="flex flex-col md:flex-row gap-1.5 md:gap-4">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden="true" className={`block text-sm font-semibold text-slate-700 ${INLINE_LABEL_CLASS}`}>
        {label}<span className="text-rose-500 ml-0.5">*</span>
      </span>
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex flex-wrap gap-3">
          {Object.entries(options).map(([optionValue, optionLabel]) => (
            <label
              key={optionValue}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                disabled ? 'cursor-not-allowed' : 'cursor-pointer'
              } ${disabled && value !== optionValue ? 'opacity-50' : ''} ${
                value === optionValue
                  ? 'border-[#127e7a] bg-[#f0f9f8] text-[#127e7a] ring-2 ring-[#127e7a]/15'
                  : error
                    ? 'border-rose-300 bg-rose-50/60 text-slate-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={optionValue}
                checked={value === optionValue}
                onChange={() => onChange(optionValue)}
                className={`w-4 h-4 accent-[#127e7a] ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              />
              {optionLabel}
            </label>
          ))}
        </div>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      </div>
    </fieldset>
  );
}
