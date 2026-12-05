import { useEffect, useId, useState } from 'react';
import { Search } from 'lucide-react';
import { inputClass } from './PrescriptionPanel';

/** BR-59-03: active ordinary medicines, searched by name, active ingredient, strength, code or registration number. */
export function MedicineSearch({ searchMedicines, chosenIds, onPick }) {
    const id = useId();
    const [query, setQuery] = useState('');
    const [options, setOptions] = useState([]);

    useEffect(() => {
        const keyword = query.trim();
        if (keyword.length < 2) return undefined;
        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            searchMedicines(keyword, controller.signal)
                .then((result) => setOptions(result ?? []))
                .catch((err) => { if (err?.name !== 'AbortError') setOptions([]); });
        }, 300);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query, searchMedicines]);

    const pick = (medicine) => {
        onPick(medicine);
        setQuery('');
        setOptions([]);
    };

    return (
        <div>
            <label htmlFor={id} className="block text-xs font-semibold text-slate-700">Thêm thuốc</label>
            <span className="relative mt-1 block">
                <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                    id={id}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Nhập tên thuốc, hoạt chất, hàm lượng, mã thuốc hoặc số đăng ký để tìm..."
                    className={`${inputClass} h-10 border-slate-200 pl-9`}
                />
            </span>
            {query.trim().length >= 2 && options.length > 0 && (
                <div role="listbox" aria-label="Kết quả tìm thuốc" className="mt-1 max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                    {options.map((medicine) => {
                        const taken = chosenIds.includes(medicine.id);
                        return (
                            <button
                                key={medicine.id}
                                type="button"
                                role="option"
                                aria-selected={false}
                                disabled={taken}
                                onClick={() => pick(medicine)}
                                className="block w-full rounded-md px-3 py-2 text-left text-xs hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <span className="font-semibold text-slate-800">{medicine.name}</span>
                                <span className="ml-2 text-slate-500">{[medicine.activeIngredient, medicine.strength, medicine.route, medicine.unit, medicine.registration && `SĐK ${medicine.registration}`].filter(Boolean).join(' · ')}</span>
                                {taken && <span className="ml-2 text-teal-700">(đã có trong đơn)</span>}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
