

// form dung chung cho UC-37 tao ho so va UC-38 sua ho so
export const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-100 read-only:bg-slate-100';

export const labelClass = 'block text-sm font-medium text-slate-700';

// loi hien mau do duoi truong
export function FieldError({ name, error }) {
    return error ? (
        <p id={`${name}-error`} className="mt-1 text-xs font-medium text-red-600">{error}</p>
    ) : null;
}

export function Field({
    label,
    name,
    form,
    errors,
    onChange,
    onBlur,
    required = false,
    ...props
}) {
    const error = errors?.[name];
    return (
        <div>
            <label htmlFor={name} className={labelClass}>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <input
                id={name}
                name={name}
                value={form[name] ?? ''}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${name}-error` : undefined}
                className={`${inputClass} ${error ? 'border-red-400' : ''}`}
                {...props}
            />
            <FieldError name={name} error={error} />
        </div>
    );
}

export function SelectField({
    label,
    name,
    form,
    errors,
    onChange,
    onBlur,
    options,
    required = false,
    ...props
}) {
    const error = errors?.[name];
    return (
        <div>
            <label htmlFor={name} className={labelClass}>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <select
                id={name}
                name={name}
                value={form[name] ?? ''}
                onChange={onChange}
                onBlur={onBlur}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${name}-error` : undefined}
                className={`${inputClass} ${error ? 'border-red-400' : ''}`}
                {...props}
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <FieldError name={name} error={error} />
        </div>
    );
}

export function Dialog({ title, children }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl">
                <h3 className="text-lg font-bold text-slate-800">{title}</h3>
                {children}
            </div>
        </div>
    );
}
