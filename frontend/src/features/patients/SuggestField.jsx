import { useState } from 'react';
import { inputClass, labelClass, FieldError } from './PatientFormFields';
import { fold } from './patientData';

/**
 * O nhap co bang goi y trang xo xuong (giong cac o chon khac) nhung go duoc de loc.
 * Chon bang chuot hoac phim mui ten / Enter; Esc dong bang.
 */
export function SuggestField({
    label, name, form, errors, required = false, placeholder, options, onType, onPick, onBlur, emptyText,
}) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const value = form[name] ?? '';
    const error = errors?.[name];
    const listId = `${name}-options`;
    const query = fold(value);
    // dang hien dung ten da chon thi hien ca danh sach de chon lai
    const shown = !query || options.some((item) => fold(item.name) === query)
        ? options
        : options.filter((item) => fold(item.name).includes(query));

    const pick = (item) => {
        onPick(item);
        setOpen(false);
        setActive(-1);
    };

    const handleKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            if (!shown.length) return;
            const step = event.key === 'ArrowDown' ? 1 : -1;
            setActive((current) => (current + step + shown.length) % shown.length);
        } else if (event.key === 'Enter' && open && shown[active]) {
            event.preventDefault();
            pick(shown[active]);
        } else if (event.key === 'Escape') {
            setOpen(false);
        }
    };

    return (
        <div className="relative">
            <label htmlFor={name} className={labelClass}>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>
            <input
                id={name}
                name={name}
                value={value}
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={open && shown[active] ? `${listId}-${active}` : undefined}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${name}-error` : undefined}
                autoComplete="off"
                placeholder={placeholder}
                className={`${inputClass} ${error ? 'border-red-400' : ''}`}
                onFocus={() => setOpen(true)}
                onClick={() => setOpen(true)}
                onChange={(event) => {
                    onType(event.target.value);
                    setOpen(true);
                    setActive(-1);
                }}
                onKeyDown={handleKeyDown}
                onBlur={(event) => {
                    setOpen(false);
                    onBlur?.(event);
                }}
            />
            {open && (
                <ul
                    id={listId}
                    role="listbox"
                    aria-label={`Danh sách ${label}`}
                    className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                >
                    {shown.length ? shown.map((item, index) => (
                        <li
                            key={item.code}
                            id={`${listId}-${index}`}
                            role="option"
                            aria-selected={fold(item.name) === query}
                            // giu focus o o nhap de bang khong dong truoc khi chon
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => pick(item)}
                            className={`cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 ${
                                index === active ? 'bg-teal-50' : ''} ${fold(item.name) === query ? 'font-semibold text-teal-700' : ''}`}
                        >
                            {item.name}
                        </li>
                    )) : (
                        <li className="px-3 py-2 text-sm text-slate-400">{emptyText}</li>
                    )}
                </ul>
            )}
            <FieldError name={name} error={error} />
        </div>
    );
}
